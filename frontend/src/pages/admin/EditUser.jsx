import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  ShieldCheck,
  ChevronLeft,
  AlertCircle,
} from "lucide-react";
import api from "../../services/api";
import { AdminLayout } from "../../components/layout/AdminLayout";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";

function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("superviseur");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      setFetching(true);
      try {
        const res = await api.get(`/users/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        setNom(res.data.nom);
        setEmail(res.data.email);
        setRole(res.data.role);
      } catch {
        setMessage("Erreur lors du chargement");
      } finally {
        setFetching(false);
      }
    };

    fetchUser();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await api.put(
    `/users/${id}`,
    {
      nom,
      email,
      password,
      role,
    },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );

      setMessage(res.data.message);

      setTimeout(() => {
        navigate("/admin/users");
      }, 1500);
    } catch (error) {
      setMessage("Erreur lors de la modification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Modifier utilisateur">
      <div className="max-w-3xl mx-auto w-full space-y-6 min-h-[calc(100vh-10rem)] flex flex-col justify-center pb-8">
        
        {/* Header */}
        <div className="space-y-3">
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 text-sm text-[#5E81A2] dark:text-slate-400 hover:text-[#1F3A5F] dark:hover:text-white transition"
          >
            <ChevronLeft size={18} />
            Retour à la liste
          </Link>

          <div>
            <h2 className="text-3xl font-bold text-[#1F3A5F] dark:text-white">
              Modifier l'utilisateur
            </h2>
            <p className="text-sm text-[#5E81A2] dark:text-slate-400">
              Mettre à jour les informations et les droits d’accès.
            </p>
          </div>
        </div>

        {/* Loading */}
        {fetching ? (
          <Card className="p-6 rounded-xl border dark:border-space-700 dark:bg-space-800">
            <div className="h-10 bg-[#F4F8FB] dark:bg-space-700 animate-pulse rounded"></div>
          </Card>
        ) : (
          <Card className="p-8 rounded-2xl border border-[#E8F0F7] dark:border-space-700 bg-white dark:bg-space-800 shadow-sm dark:shadow-none">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* User Info */}
              <div className="flex items-center gap-3 p-4 bg-[#F8FBFD] dark:bg-space-900/50 border border-[#E8F0F7] dark:border-space-700 rounded-xl">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img
                    src={`https://ui-avatars.com/api/?name=${nom}&background=1F3A5F&color=fff`}
                    alt={nom}
                  />
                </div>
                <div>
                  <p className="font-semibold text-[#1F3A5F] dark:text-white">{nom}</p>
                  <p className="text-xs text-[#8BA4B8] dark:text-slate-500">{email}</p>
                </div>
              </div>

              {/* Inputs */}
              <div className="grid md:grid-cols-2 gap-5">
                <Input
                  label="Nom complet"
                  icon={User}
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  required
                />

                <Input
                  label="Email"
                  type="email"
                  icon={Mail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <Input
                  label="Nouveau mot de passe"
                  type="password"
                  icon={Lock}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Laisser vide si inchangé"
                />

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#1F3A5F] dark:text-slate-300">
                    Rôle
                  </label>

                  <div className="relative">
                    <ShieldCheck
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A5B9C9] dark:text-slate-500"
                      size={18}
                    />
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DCE7F0] dark:border-space-700 bg-white dark:bg-space-900 text-[#1F3A5F] dark:text-slate-200 focus:border-[#5FA8D3] dark:focus:border-primary-500 outline-none transition"
                    >
                      <option value="admin">Administrateur</option>
                      <option value="superviseur">Superviseur</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="flex items-start gap-3 p-4 bg-[#F8FBFD] dark:bg-space-900/50 border dark:border-space-700 rounded-xl">
                <AlertCircle size={18} className="text-[#5FA8D3] dark:text-primary-400" />
                <p className="text-sm text-[#5E81A2] dark:text-slate-400">
                  Modifier les droits impacte directement l’accès aux données.
                </p>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <Link to="/admin/users">
                  <Button variant="secondary">Annuler</Button>
                </Link>

                <Button type="submit" disabled={loading}>
                  {loading ? "Enregistrement..." : "Enregistrer"}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Message */}
        {message && (
          <div
            className={`p-4 rounded-xl border text-sm ${
              message.toLowerCase().includes("erreur")
                ? "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800"
                : "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800"
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default EditUser;