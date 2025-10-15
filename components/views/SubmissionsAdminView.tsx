import React, { useState, useMemo } from 'react';
import { User, ContentSubmission, Notification } from '../../types';
import { DownloadIcon, CloseIcon } from '../icons/Icons';

interface SubmissionsAdminViewProps {
  users: User[];
  submissions: ContentSubmission[];
  notifications: Notification[];
  onUpdateSubmissions: (updatedSubmissions: ContentSubmission[]) => void;
  onUpdateNotifications: (updatedNotifications: Notification[]) => void;
}

const statusStyles = {
    approved: 'bg-green-500/20 text-green-400',
    pending: 'bg-amber-500/20 text-amber-400',
    rejected: 'bg-red-500/20 text-red-400',
};

const SubmissionsAdminView: React.FC<SubmissionsAdminViewProps> = ({ users, submissions, onUpdateSubmissions, notifications, onUpdateNotifications }) => {
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState<ContentSubmission | null>(null);
    const [adminDecision, setAdminDecision] = useState<'approved' | 'rejected' | ''>('');
    const [salesLink, setSalesLink] = useState('');
    const [rejectionReason, setRejectionReason] = useState('');
    
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;
    
    const getStatusText = (status: 'approved' | 'pending' | 'rejected') => {
        switch (status) {
            case 'approved': return "Validé";
            case 'pending': return "En attente";
            case 'rejected': return "Refusé";
        }
    };

    const submissionsWithUserData = useMemo(() => {
        return submissions.map(sub => {
            const user = users.find(u => u.id === sub.userId);
            return { ...sub, userName: user?.name || 'N/A', userEmail: user?.email || 'N/A' };
        }).sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
    }, [submissions, users]);
    
    const filteredSubmissions = useMemo(() => {
        return submissionsWithUserData.filter(sub => {
            const searchTermLower = searchTerm.toLowerCase();
            const matchesSearch = searchTermLower === '' ||
                sub.userName.toLowerCase().includes(searchTermLower) ||
                sub.title.toLowerCase().includes(searchTermLower);

            const matchesDate = dateFilter === '' || sub.submissionDate === dateFilter;
            
            const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;

            return matchesSearch && matchesDate && matchesStatus;
        });
    }, [submissionsWithUserData, searchTerm, dateFilter, statusFilter]);

    const paginatedSubmissions = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredSubmissions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredSubmissions, currentPage]);
    const totalPages = Math.ceil(filteredSubmissions.length / ITEMS_PER_PAGE);

    const handleOpenModal = (submission: ContentSubmission) => {
        setSelectedSubmission(submission);
        setAdminDecision(submission.status === 'pending' ? '' : submission.status);
        setSalesLink(submission.salesLink || '');
        setRejectionReason(submission.rejectionReason || '');
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedSubmission(null);
        setAdminDecision('');
        setSalesLink('');
        setRejectionReason('');
    };

    const handleConfirmDecision = () => {
        if (!selectedSubmission || !adminDecision) return;
        
        const statusChanged = selectedSubmission.status !== adminDecision;

        const updatedSubmission = {
            ...selectedSubmission,
            status: adminDecision,
            salesLink: adminDecision === 'approved' ? salesLink : '',
            rejectionReason: adminDecision === 'rejected' ? rejectionReason : '',
        };

        const updatedSubmissions = submissions.map(s => s.id === updatedSubmission.id ? updatedSubmission : s);
        onUpdateSubmissions(updatedSubmissions);
        
        if (statusChanged) {
             const message = adminDecision === 'approved' 
                ? `Votre soumission "${selectedSubmission.title}" a été validée.`
                : `Votre soumission "${selectedSubmission.title}" a été refusée.`;

             const newNotification: Notification = {
                id: `notif-${Date.now()}`,
                userId: selectedSubmission.userId,
                message: message,
                read: false,
                timestamp: new Date().toISOString(),
                type: 'status_change',
            };
            onUpdateNotifications([newNotification, ...notifications]);
        }

        handleCloseModal();
    };
    
    const handleDownload = (filename: string | undefined) => {
        if (!filename) return;
        const content = `This is a simulation file for: ${filename}`;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const InfoField: React.FC<{label: string, value?: string | boolean}> = ({label, value}) => (
        <div>
            <p className="text-sm font-medium text-gray-400">{label}</p>
            <p className="text-base text-white bg-gray-800 p-2 rounded-md mt-1 break-words">
                {typeof value === 'boolean' ? (value ? "Oui" : "Non") : (value || 'N/A')}
            </p>
        </div>
    );

    return (
        <>
        <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center space-x-3 mb-6">
                <DownloadIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Gestion des soumissions de contenu</h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 mb-6">
                <input
                    type="text"
                    placeholder="Rechercher par nom ou titre..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-auto flex-grow px-3 py-2 border border-gray-700 bg-black text-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
                <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-700 bg-black text-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="px-3 py-2 border border-gray-700 bg-black text-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                    <option value="all">Tous les statuts</option>
                    <option value="pending">En attente</option>
                    <option value="approved">Validé</option>
                    <option value="rejected">Refusé</option>
                </select>
            </div>
            
            <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-800/50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Utilisateur</th>
                            <th scope="col" className="px-6 py-3">Titre du contenu</th>
                            <th scope="col" className="px-6 py-3">Date de soumission</th>
                            <th scope="col" className="px-6 py-3">Statut</th>
                            <th scope="col" className="px-6 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedSubmissions.map(sub => (
                             <tr key={sub.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                                <td className="px-6 py-4">
                                    <div className="font-medium text-white">{sub.userName}</div>
                                    <div className="text-xs text-gray-500">{sub.userEmail}</div>
                                </td>
                                <td className="px-6 py-4 font-medium text-gray-300">{sub.title}</td>
                                <td className="px-6 py-4">{new Date(sub.submissionDate).toLocaleDateString('fr-FR')}</td>
                                <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[sub.status]}`}>{getStatusText(sub.status)}</span></td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => handleOpenModal(sub as ContentSubmission)} className="font-medium text-yellow-400 hover:underline">Ouvrir</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="sm:hidden grid grid-cols-1 gap-4">
                {paginatedSubmissions.map(sub => (
                    <div key={sub.id} className="bg-gray-800 rounded-lg p-4 shadow-md">
                        <div className="flex justify-between items-start">
                            <h3 className="font-semibold text-white pr-2">{sub.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[sub.status]}`}>{getStatusText(sub.status)}</span>
                        </div>
                        <div className="mt-2 text-sm text-gray-400">
                            <p>{sub.userName}</p>
                            <p>{sub.userEmail}</p>
                        </div>
                        <div className="mt-4 text-sm">
                            <p className="text-gray-500">Date de soumission</p>
                            <p className="text-gray-300">{new Date(sub.submissionDate).toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-700 text-right">
                            <button onClick={() => handleOpenModal(sub as ContentSubmission)} className="font-medium text-yellow-400 hover:underline">Ouvrir</button>
                        </div>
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
                <div className="bg-gray-900 rounded-xl shadow-lg w-full max-w-4xl border border-gray-800 flex flex-col max-h-[90vh]">
                    <div className="flex justify-between items-center p-4 border-b border-gray-800 flex-shrink-0">
                        <h3 className="text-lg font-semibold text-white">{`Examen: ${selectedSubmission.title}`}</h3>
                        <button onClick={handleCloseModal}><CloseIcon className="h-6 w-6 text-gray-400 hover:text-white"/></button>
                    </div>
                    <div className="p-4 md:p-6 space-y-6 overflow-y-auto">
                        <section>
                            <h4 className="font-semibold text-yellow-400 mb-3 border-b border-gray-700 pb-2">Informations Soumises</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <InfoField label="Titre du contenu" value={selectedSubmission.title} />
                               <InfoField label="Catégorie" value={selectedSubmission.category} />
                               <InfoField label="Date de création" value={new Date(selectedSubmission.creationDate).toLocaleDateString('fr-FR')} />
                               <InfoField label="Droits Exclusifs Confirmés" value={selectedSubmission.hasRights} />
                               <div className="md:col-span-2"> <InfoField label="Synopsis" value={selectedSubmission.synopsis} /> </div>
                               <div className="md:col-span-2"> <InfoField label="Lien Contenu (Google Drive)" value={selectedSubmission.contentLink} /> </div>
                               <div className="md:col-span-2"> <InfoField label="Lien Bande Annonce (Google Drive)" value={selectedSubmission.trailerLink} /> </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-400">Fiche Technique</p>
                                    <div className="flex items-center justify-between bg-gray-800 p-2 rounded-md mt-1">
                                        <span className="text-base text-white truncate pr-2">{selectedSubmission.techSheetName || 'N/A'}</span>
                                        {selectedSubmission.techSheetName && (
                                            <button onClick={() => handleDownload(selectedSubmission.techSheetName)} className="text-yellow-400 hover:text-yellow-300 flex-shrink-0" title={`Télécharger ${selectedSubmission.techSheetName}`}>
                                                <DownloadIcon className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-400">Affiche</p>
                                    <div className="flex items-center justify-between bg-gray-800 p-2 rounded-md mt-1">
                                        <span className="text-base text-white truncate pr-2">{selectedSubmission.coverArtName || 'N/A'}</span>
                                        {selectedSubmission.coverArtName && (
                                            <button onClick={() => handleDownload(selectedSubmission.coverArtName)} className="text-yellow-400 hover:text-yellow-300 flex-shrink-0" title={`Télécharger ${selectedSubmission.coverArtName}`}>
                                                <DownloadIcon className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>
                        <section>
                            <h4 className="font-semibold text-yellow-400 mb-3 border-b border-gray-700 pb-2">Action Administrateur</h4>
                            <div className="flex items-center space-x-8">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" name="decision" value="approved" checked={adminDecision === 'approved'} onChange={() => setAdminDecision('approved')} className="h-4 w-4 text-yellow-500 bg-gray-700 border-gray-600 focus:ring-yellow-500"/>
                                    <span className="text-green-400 font-medium">Valider</span>
                                </label>
                                 <label className="flex items-center space-x-2 cursor-pointer">
                                    <input type="radio" name="decision" value="rejected" checked={adminDecision === 'rejected'} onChange={() => setAdminDecision('rejected')} className="h-4 w-4 text-yellow-500 bg-gray-700 border-gray-600 focus:ring-yellow-500"/>
                                    <span className="text-red-400 font-medium">Refuser</span>
                                </label>
                            </div>
                            {adminDecision === 'approved' && (
                                <div className="mt-4 animate-fade-in">
                                    <label className="block text-sm font-medium text-gray-300">Lien de la page de vente</label>
                                    <input type="url" value={salesLink} onChange={(e) => setSalesLink(e.target.value)} placeholder="https://..." className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/>
                                </div>
                            )}
                             {adminDecision === 'rejected' && (
                                <div className="mt-4 animate-fade-in">
                                    <label className="block text-sm font-medium text-gray-300">Raison du refus</label>
                                    <textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={4} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/>
                                </div>
                            )}
                        </section>
                    </div>
                    <div className="flex justify-end p-4 bg-gray-800/50 rounded-b-xl flex-shrink-0">
                         <button onClick={handleConfirmDecision} disabled={!adminDecision} className="px-6 py-2 text-sm font-medium text-gray-900 bg-yellow-500 rounded-md hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed">
                            OK
                        </button>
                    </div>
                </div>
            </div>
        )}
        </>
    );
};

export default SubmissionsAdminView;
