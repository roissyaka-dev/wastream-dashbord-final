
import React, { useState, useMemo, useEffect } from 'react';
import { User, ContentSubmission, Notification } from '../../types';
import { UploadIcon, CloseIcon } from '../icons/Icons';
import { db, storage } from '../../firebaseConfig';
import { collection, addDoc, query, where, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface SubmitContentViewProps {
    user: User;
    users: User[];
}

const ProgressBar: React.FC<{ currentStep: number; totalSteps: number }> = ({ currentStep, totalSteps }) => {
    const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);
    const stepLabels = ["Étape 1: Informations de base", "Étape 2: Médias et Fichiers", "Étape 3: Finalisation"];
    return (
        <ol className="flex items-center w-full text-sm font-medium text-center text-gray-500 sm:text-base mb-8">
            {steps.map((step, index) => (
                <li key={step} className={`flex md:w-full items-center ${currentStep >= step ? 'text-yellow-500' : ''} ${index < steps.length - 1 ? "after:content-[''] after:w-full after:h-1 after:border-b after:border-gray-700 after:border-1 after:hidden sm:after:inline-block after:mx-6 xl:after:mx-10" : ""} ${currentStep > step ? 'after:border-yellow-500' : ''}`}>
                    <span className={`flex items-center flex-col sm:flex-row ${index < steps.length - 1 ? 'sm:after:content-['/']' : ''} sm:after:mx-2 after:text-gray-500`}>
                        <span className={`flex items-center justify-center w-8 h-8 me-2 text-xs border rounded-full shrink-0 ${currentStep >= step ? 'border-yellow-500' : 'border-gray-700'}`}>
                            {step}
                        </span>
                        <span className="text-xs sm:text-base hidden sm:inline-flex">{stepLabels[index]}</span>
                    </span>
                </li>
            ))}
        </ol>
    );
};

const statusStyles = {
    approved: 'bg-green-500/20 text-green-400',
    pending: 'bg-amber-500/20 text-amber-400',
    rejected: 'bg-red-500/20 text-red-400',
};

const SubmitContentView: React.FC<SubmitContentViewProps> = ({ user, users }) => {
    const [step, setStep] = useState(1);
    const initialFormState = {
        title: '', category: '', synopsis: '', contentLink: '', trailerLink: '',
        techSheet: null as File | null, coverArt: null as File | null,
        creationDate: '', hasRights: false,
    };
    const [formData, setFormData] = useState(initialFormState);
    const [wordCount, setWordCount] = useState(0);
    const [submissions, setSubmissions] = useState<ContentSubmission[]>([]);

    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<ContentSubmission | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [linkCopied, setLinkCopied] = useState(false);
    const ITEMS_PER_PAGE = 5;
    
    useEffect(() => {
        if (!user.id) return;
        const q = query(collection(db, 'submissions'), where('userId', '==', user.id));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const userSubmissions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ContentSubmission));
            setSubmissions(userSubmissions);
        });
        return () => unsubscribe();
    }, [user.id]);

    const paginatedSubmissions = useMemo(() => {
        const sortedSubmissions = [...submissions].sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return sortedSubmissions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [submissions, currentPage]);
    const totalPages = Math.ceil(submissions.length / ITEMS_PER_PAGE);

    const categories = [ "film long métrage", "court-métrage", "série", "stand up", "documentaire", "TV show/Podcast", "Clip musical", "spectacle", "télé réalité", "jeux et concours", "Religion", "Autres" ];
    
    const getStatusText = (status: 'approved' | 'pending' | 'rejected') => {
        switch (status) {
            case 'approved': return "Validé";
            case 'pending': return "En attente";
            case 'rejected': return "Refusé";
        }
    };

    const handleActionClick = (submission: ContentSubmission) => {
        setSelectedSubmission(submission);
        setModalOpen(true);
    };

    const handleCopyLink = () => {
        if (selectedSubmission?.salesLink) {
            navigator.clipboard.writeText(selectedSubmission.salesLink);
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
        else if (type === 'file') setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).files?.[0] || null }));
        else {
            if (name === 'synopsis') {
                const words = value.trim().split(/\s+/).filter(Boolean);
                if (words.length > 500) return;
                setWordCount(words.length);
            }
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const isStep1Valid = () => formData.title.trim() !== '' && formData.category !== '' && formData.synopsis.trim() !== '';
    const isStep2Valid = () => formData.contentLink.trim() !== '' && formData.techSheet !== null && formData.coverArt !== null;
    const isStep3Valid = () => formData.creationDate !== '' && formData.hasRights;

    const nextStep = () => {
        if (step === 1 && isStep1Valid()) setStep(s => s + 1);
        else if (step === 2 && isStep2Valid()) setStep(s => s + 1);
    };
    const prevStep = () => setStep(s => s - 1);
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isStep3Valid()) return;

        try {
            let techSheetURL = '';
            if (formData.techSheet) {
                const techSheetRef = ref(storage, `techSheets/${Date.now()}_${formData.techSheet.name}`);
                await uploadBytes(techSheetRef, formData.techSheet);
                techSheetURL = await getDownloadURL(techSheetRef);
            }

            let coverArtURL = '';
            if (formData.coverArt) {
                const coverArtRef = ref(storage, `coverArt/${Date.now()}_${formData.coverArt.name}`);
                await uploadBytes(coverArtRef, formData.coverArt);
                coverArtURL = await getDownloadURL(coverArtRef);
            }

            const newSubmission: Omit<ContentSubmission, 'id'> = {
                userId: user.id,
                title: formData.title,
                category: formData.category,
                synopsis: formData.synopsis,
                contentLink: formData.contentLink,
                trailerLink: formData.trailerLink,
                techSheetUrl: techSheetURL,
                coverArtUrl: coverArtURL,
                creationDate: formData.creationDate,
                hasRights: formData.hasRights,
                techSheetName: formData.techSheet?.name || '',
                coverArtName: formData.coverArt?.name || '',
                submissionDate: new Date().toISOString().split('T')[0],
                status: 'pending',
            };

            const submissionRef = await addDoc(collection(db, 'submissions'), newSubmission);

            const currentUser = users.find(u => u.id === user.id);
            const newNotification: Omit<Notification, 'id'> = {
                userId: 'admin',
                message: `Nouveau contenu soumis par ${currentUser?.name || 'un utilisateur'}: "${newSubmission.title}"`,
                read: false,
                timestamp: new Date().toISOString(),
                type: 'submission',
            };
            await addDoc(collection(db, 'notifications'), newNotification);

            alert("Contenu soumis avec succès ! Son statut est maintenant 'En attente'.");
            setFormData(initialFormState);
            setWordCount(0);
            setStep(1);
        } catch (error) {
            console.error("Error submitting content: ", error);
            alert("Une erreur s'est produite lors de la soumission du contenu.");
        }
    };

    const today = new Date().toISOString().split("T")[0];
    const currentUser = users.find(u => u.id === user.id);

    return (
        <>
        <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-8 max-w-4xl mx-auto">
             <div className="flex items-center space-x-3 mb-6">
                <UploadIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Soumettre un nouveau contenu</h2>
            </div>

            <ProgressBar currentStep={step} totalSteps={3} />
            
            <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 text-sm rounded-lg p-4 mb-8">
                <strong>Attention :</strong> Veuillez d'abord téléverser vos fichiers vidéo sur une plateforme comme Google Drive, puis collez le lien de partage dans le champ approprié de ce formulaire.
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {step === 1 && (
                    <div className="space-y-4 animate-fade-in">
                        <h3 className="text-lg font-semibold text-yellow-400 border-b border-gray-700 pb-2">Étape 1: Informations de base</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div> <label className="block text-sm font-medium text-gray-400">Nom de l'utilisateur</label> <input type="text" value={currentUser?.name || ''} disabled className="mt-1 w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-500 rounded-md cursor-not-allowed"/> </div>
                            <div> <label className="block text-sm font-medium text-gray-400">Email</label> <input type="email" value={currentUser?.email || ''} disabled className="mt-1 w-full px-3 py-2 bg-gray-800 border border-gray-700 text-gray-500 rounded-md cursor-not-allowed"/> </div>
                        </div>
                        <div> <label htmlFor="title" className="block text-sm font-medium text-gray-300">Titre du contenu <span className="text-red-500">*</span></label> <input id="title" name="title" type="text" value={formData.title} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/> </div>
                        <div> <label htmlFor="category" className="block text-sm font-medium text-gray-300">Catégorie <span className="text-red-500">*</span></label> <select id="category" name="category" value={formData.category} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"> <option value="" disabled>Sélectionnez une catégorie...</option> {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)} </select> </div>
                        <div> <label htmlFor="synopsis" className="block text-sm font-medium text-gray-300">Résumé / Synopsis <span className="text-red-500">*</span></label> <textarea id="synopsis" name="synopsis" rows={6} value={formData.synopsis} onChange={handleChange} required className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/> <p className="text-right text-xs text-gray-500 mt-1">{wordCount} / 500 mots</p> </div>
                    </div>
                )}
                {step === 2 && (
                    <div className="space-y-4 animate-fade-in">
                        <h3 className="text-lg font-semibold text-yellow-400 border-b border-gray-700 pb-2">Étape 2: Médias et Fichiers</h3>
                        <div> <label htmlFor="contentLink" className="block text-sm font-medium text-gray-300">Lien Google Drive du contenu <span className="text-red-500">*</span></label> <input id="contentLink" name="contentLink" type="url" value={formData.contentLink} onChange={handleChange} required placeholder="https://drive.google.com/..." className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/> </div>
                        <div> <label htmlFor="trailerLink" className="block text-sm font-medium text-gray-300">Lien Google Drive de la bande annonce (facultatif)</label> <input id="trailerLink" name="trailerLink" type="url" value={formData.trailerLink} onChange={handleChange} placeholder="https://drive.google.com/..." className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/> </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div> <label htmlFor="techSheet" className="block text-sm font-medium text-gray-300">Fiche technique (PDF) <span className="text-red-500">*</span></label> <input id="techSheet" name="techSheet" type="file" accept=".pdf" onChange={handleChange} required className="mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-gray-900 hover:file:bg-yellow-600 text-gray-400 w-full"/> {formData.techSheet && <p className="text-xs text-gray-500 mt-1">{`Fichier sélectionné : ${formData.techSheet.name}`}</p>} </div>
                            <div> <label htmlFor="coverArt" className="block text-sm font-medium text-gray-300">Affiche de couverture (Image) <span className="text-red-500">*</span></label> <input id="coverArt" name="coverArt" type="file" accept="image/*" onChange={handleChange} required className="mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-yellow-500 file:text-gray-900 hover:file:bg-yellow-600 text-gray-400 w-full"/> {formData.coverArt && <p className="text-xs text-gray-500 mt-1">{`Fichier sélectionné : ${formData.coverArt.name}`}</p>} </div>
                         </div>
                    </div>
                )}
                {step === 3 && (
                     <div className="space-y-6 animate-fade-in">
                        <h3 className="text-lg font-semibold text-yellow-400 border-b border-gray-700 pb-2">Étape 3: Finalisation</h3>
                        <div> <label htmlFor="creationDate" className="block text-sm font-medium text-gray-300">Date de création <span className="text-red-500">*</span></label> <input id="creationDate" name="creationDate" type="date" value={formData.creationDate} onChange={handleChange} required max={today} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/> </div>
                        <div className="flex items-start"> <div className="flex items-center h-5"> <input id="hasRights" name="hasRights" type="checkbox" checked={formData.hasRights} onChange={handleChange} required className="focus:ring-yellow-500 h-4 w-4 text-yellow-600 bg-gray-700 border-gray-600 rounded"/> </div> <div className="ml-3 text-sm"> <label htmlFor="hasRights" className="font-medium text-gray-300">Je confirme posséder l'exclusivité de diffusion et les droits de mon contenu <span className="text-red-500">*</span></label> </div> </div>
                    </div>
                )}
                <div className="flex justify-between pt-6 border-t border-gray-800">
                    {step > 1 && <button type="button" onClick={prevStep} className="px-6 py-2 text-sm font-medium text-gray-300 bg-gray-700 rounded-md hover:bg-gray-600">Précédent</button>}
                    <div className="ml-auto">
                        {step < 3 && <button type="button" onClick={nextStep} disabled={(step===1 && !isStep1Valid()) || (step===2 && !isStep2Valid())} className="px-6 py-2 text-sm font-medium text-gray-900 bg-yellow-500 rounded-md hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed">Suivant</button>}
                        {step === 3 && <button type="submit" disabled={!isStep3Valid()} className="px-6 py-2 text-sm font-medium text-gray-900 bg-yellow-500 rounded-md hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed">Soumettre</button>}
                    </div>
                </div>
            </form>
        </div>
        <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-8 max-w-4xl mx-auto mt-8">
            <h3 className="text-xl font-semibold text-white mb-4">Mes Contenus Soumis</h3>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-800/50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Titre</th>
                            <th scope="col" className="px-6 py-3">Date de soumission</th>
                            <th scope="col" className="px-6 py-3">Statut</th>
                            <th scope="col" className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedSubmissions.map(sub => (
                            <tr key={sub.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                                <td className="px-6 py-4 font-medium text-white">{sub.title}</td>
                                <td className="px-6 py-4">{new Date(sub.submissionDate).toLocaleDateString('fr-FR')}</td>
                                <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[sub.status]}`}>{getStatusText(sub.status)}</span></td>
                                <td className="px-6 py-4 text-right">
                                    {(sub.status === 'approved' || sub.status === 'rejected') && (
                                        <button onClick={() => handleActionClick(sub)} className="font-medium text-yellow-400 hover:underline">Voir détails</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {/* Mobile Cards */}
            <div className="sm:hidden grid grid-cols-1 gap-4">
                {paginatedSubmissions.map(sub => (
                    <div key={sub.id} className="bg-gray-800 rounded-lg p-4 shadow-md">
                         <div className="flex justify-between items-start">
                            <h4 className="font-semibold text-white pr-2">{sub.title}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[sub.status]}`}>{getStatusText(sub.status)}</span>
                        </div>
                        <div className="mt-2 text-sm">
                            <p className="text-gray-500">Soumis le</p>
                            <p className="text-gray-300">{new Date(sub.submissionDate).toLocaleDateString('fr-FR')}</p>
                        </div>
                        {(sub.status === 'approved' || sub.status === 'rejected') && (
                            <div className="mt-4 pt-4 border-t border-gray-700 text-right">
                                <button onClick={() => handleActionClick(sub)} className="font-medium text-yellow-400 hover:underline">
                                    Voir détails
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
             {totalPages > 1 && (
                <div className="flex justify-end items-center mt-4 space-x-2">
                    <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1} className="px-3 py-1 text-sm bg-gray-700 rounded-md disabled:opacity-50">Précédent</button>
                    <span className="text-sm text-gray-400">{`Page ${currentPage} sur ${totalPages}`}</span>
                    <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages} className="px-3 py-1 text-sm bg-gray-700 rounded-md disabled:opacity-50">Suivant</button>
                </div>
            )}
        </div>
        {isModalOpen && selectedSubmission && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <div className="bg-gray-900 rounded-xl shadow-lg w-full max-w-lg border border-gray-800">
                    <div className="flex justify-between items-center p-4 border-b border-gray-800">
                        <h3 className="text-lg font-semibold text-white">Détails de la soumission</h3>
                        <button onClick={() => setModalOpen(false)}><CloseIcon className="h-6 w-6 text-gray-400 hover:text-white"/></button>
                    </div>
                    <div className="p-4 sm:p-6 space-y-4">
                        <p><strong className="text-gray-400">Titre:</strong> <span className="text-white">{selectedSubmission.title}</span></p>
                        {selectedSubmission.status === 'approved' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Lien de vente</label>
                                <div className="flex items-center space-x-2">
                                    <input type="text" readOnly value={selectedSubmission.salesLink} className="w-full px-3 py-2 border border-gray-700 bg-black text-gray-400 rounded-md"/>
                                    <button onClick={handleCopyLink} className="px-4 py-2 text-sm font-medium text-gray-900 bg-yellow-500 rounded-md hover:bg-yellow-600">{linkCopied ? "Copié !" : "Copier"}</button>
                                </div>
                            </div>
                        )}
                        {selectedSubmission.status === 'rejected' && (
                            <div>
                                <p className="text-gray-400 font-medium mb-1">Raison du refus :</p>
                                <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-sm rounded-lg p-3">
                                    <p>{selectedSubmission.rejectionReason}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
        </>
    );
};

export default SubmitContentView;