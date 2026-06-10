import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  UserPlus,
  Edit3,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  AlertTriangle,
} from "lucide-react";
import api from "../../services/api";
import { AdminLayout } from "../../components/layout/AdminLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";

function UsersList() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const navigate = useNavigate();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get("/users", {
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});
      setUsers(response.data);
    } catch (error) {
      setMessage("Erreur lors du chargement des utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openDeleteModal = (user) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setUserToDelete(null);
  };

  const handleDelete = async () => {
    if (!userToDelete) return;

    setDeleteLoading(true);
    try {
    await api.delete(`/users/${userToDelete.id}`, {
    headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });      setUsers(users.filter((u) => u.id !== userToDelete.id));
      closeDeleteModal();
    } catch (error) {
      setMessage("Erreur lors de la suppression");
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Gestion des utilisateurs">
      <div className="space-y-6">

        {/* Search */}
        <Card className="p-4 rounded-2xl border border-[#E8F0F7] dark:border-space-700 shadow-sm dark:shadow-none bg-white dark:bg-space-800">
          <div className="relative max-w-md">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A5B9C9] dark:text-slate-500"
              size={18}
            />
            <input
              type="text"
              placeholder="Rechercher par nom, email ou rôle..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#DCE7F0] dark:border-space-700 bg-white dark:bg-space-900 outline-none focus:border-[#5FA8D3] dark:focus:border-primary-500 text-[#1F3A5F] dark:text-slate-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </Card>

        {/* Table */}
        <Card className="p-0 overflow-hidden rounded-2xl border border-[#E8F0F7] dark:border-space-700 shadow-sm dark:shadow-none bg-white dark:bg-space-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F8FBFD] dark:bg-space-900/50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-[#7E9BB3] dark:text-slate-400 uppercase">
                    Utilisateur
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#7E9BB3] dark:text-slate-400 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#7E9BB3] dark:text-slate-400 uppercase text-center">
                    Rôle
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold text-[#7E9BB3] dark:text-slate-400 uppercase text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  Array(5)
                    .fill(0)
                    .map((_, i) => (
                      <tr key={i} className="border-t border-[#EEF4F8]">
                        <td colSpan="4" className="px-6 py-5">
                          <div className="h-10 rounded-lg bg-[#F4F8FB] animate-pulse"></div>
                        </td>
                      </tr>
                    ))
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-t border-[#EEF4F8] dark:border-space-700 hover:bg-[#FAFCFE] dark:hover:bg-space-700/50 transition"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full overflow-hidden border border-[#E8F0F7] dark:border-space-600">
                            <img
                              src={`https://ui-avatars.com/api/?name=${user.nom}&background=1F3A5F&color=fff&bold=true`}
                              alt={user.nom}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-[#1F3A5F] dark:text-white">
                              {user.nom}
                            </p>
                            <p className="text-xs text-[#8BA4B8] dark:text-slate-500">
                              ID #{user.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-[#5E81A2] dark:text-slate-300">
                        {user.email}
                      </td>

                      <td className="px-6 py-5 text-center">
                        <Badge
                          variant={user.role === "admin" ? "admin" : "superviseur"}
                          className="px-3 py-1 min-w-[100px]"
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            {user.role === "admin" ? (
                              <ShieldCheck size={14} />
                            ) : (
                              <UserCheck size={14} />
                            )}
                            <span>{user.role}</span>
                          </div>
                        </Badge>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/admin/users/edit/${user.id}`}>
                            <button className="p-2 rounded-lg text-[#5E81A2] dark:text-slate-400 hover:bg-[#F4F8FB] dark:hover:bg-space-600 hover:text-[#1F3A5F] dark:hover:text-white transition">
                              <Edit3 size={18} />
                            </button>
                          </Link>

                          <button
                            onClick={() => openDeleteModal(user)}
                            className="p-2 rounded-lg text-[#D16B6B] dark:text-rose-400 hover:bg-[#FFF1F1] dark:hover:bg-rose-900/30 transition"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-[#EEF4F8]">
                    <td colSpan="4" className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Users className="text-[#D6E2EB]" size={52} />
                        <p className="text-[#8BA4B8] font-medium">
                          Aucun utilisateur trouvé
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-[#FAFCFE] dark:bg-space-900/50 border-t border-[#EEF4F8] dark:border-space-700 flex items-center justify-between">
            <span className="text-sm text-[#7E9BB3] dark:text-slate-500">
              {filteredUsers.length} utilisateur(s)
            </span>

            <div className="flex items-center gap-2">
              <button
                className="p-2 rounded-lg text-[#A5B9C9] dark:text-slate-600 hover:bg-white dark:hover:bg-space-700 transition"
                disabled
              >
                <ChevronLeft size={18} />
              </button>
              <button className="w-8 h-8 rounded-lg bg-[#1F3A5F] dark:bg-primary-600 text-white text-sm font-semibold">
                1
              </button>
              <button
                className="p-2 rounded-lg text-[#A5B9C9] dark:text-slate-600 hover:bg-white dark:hover:bg-space-700 transition"
                disabled
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </Card>

        {/* Message */}
        {message && (
          <div className="fixed bottom-6 right-6 px-4 py-3 bg-white dark:bg-space-800 border border-[#F1D5D5] dark:border-rose-900/50 shadow-lg rounded-2xl flex items-center gap-3 z-50">
            <AlertTriangle className="text-rose-500" size={20} />
            <span className="text-sm font-medium text-[#1F3A5F] dark:text-slate-200">
              {message}
            </span>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        title="Supprimer l'utilisateur"
        type="danger"
        variant="colored"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={closeDeleteModal}
              disabled={deleteLoading}
            >
              Annuler
            </Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={deleteLoading}
              className="flex items-center gap-2"
            >
              {deleteLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Trash2 size={16} />
                  <span>Supprimer</span>
                </>
              )}
            </Button>
          </>
        }
      >
        <p className="mb-3 text-[#5E81A2] dark:text-slate-400">
          Voulez-vous vraiment supprimer cet utilisateur ?
        </p>

        <div className="flex items-center gap-3 p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-100 dark:border-rose-900/50">
          <div className="w-10 h-10 bg-white dark:bg-space-800 rounded-full flex items-center justify-center font-bold text-rose-600 dark:text-rose-400">
            {userToDelete?.nom?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-rose-900 dark:text-rose-300">{userToDelete?.nom}</p>
            <p className="text-sm text-rose-600 dark:text-rose-400">{userToDelete?.email}</p>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}

export default UsersList;