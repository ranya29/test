import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  User,
  Lock,
  ShieldCheck,
  ChevronLeft,
  AlertCircle,
} from "lucide-react";
import { AdminLayout } from "../../components/layout/AdminLayout";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import api from "../../services/api";
import { validatePassword } from "../../utils/validation";

function AddUser() {
  const navigate = useNavigate();

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("superviseur");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // Validation du mot de passe selon la complexité système
    const validation = validatePassword(password);
    if (!validation.isValid) {
      setMessage(`Erreur : ${validation.message}`);
      setLoading(false);
      return;
    }

    try {
        const response = await api.post(
          "/users",
          {nom,email,password,role,}
        );

      setMessage(response.data.message);

      setTimeout(() => {
        navigate("/admin/users");
      }, 1500);
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'utilisateur:", error);
      const errorMsg = error.response?.data?.message || "Erreur lors de l'ajout (Problème de connexion ou erreur serveur)";
      setMessage(`${errorMsg}${error.response ? ` (Status: ${error.response.status})` : ""}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout title="Ajouter un utilisateur">
      <div className="max-w-3xl mx-auto w-full space-y-6 min-h-[calc(100vh-10rem)] flex flex-col justify-center pb-8">
        {/* Header */}
        <div className="space-y-3">
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 text-sm text-[#5E81A2] dark:text-slate-400 hover:text-[#1F3A5F] dark:hover:text-white transition"
          >
            <ChevronLeft size={18} />
            <span>Retour à la liste</span>
          </Link>

        </div>

        {/* Form */}
        <Card className="p-8 rounded-2xl border border-[#E8F0F7] dark:border-space-700 shadow-sm dark:shadow-none bg-white dark:bg-space-800">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-5">
              <Input
                label="Nom complet"
                icon={User}
                placeholder="Ex: Jean Dupont"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />

              <Input
                label="Adresse e-mail"
                type="email"
                icon={Mail}
                placeholder="jean@wicmic.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <Input
                label="Mot de passe"
                type="password"
                icon={Lock}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DCE7F0] dark:border-space-700 bg-white dark:bg-space-900 text-[#1F3A5F] dark:text-slate-200 outline-none focus:border-[#5FA8D3] dark:focus:border-primary-500 transition"
                  >
                    <option value="admin">Administrateur</option>
                    <option value="superviseur">Superviseur</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Info block */}
            <div className="rounded-xl bg-[#F8FBFD] dark:bg-space-900/50 border border-[#E8F0F7] dark:border-space-700 p-4 flex items-start gap-3">
              <AlertCircle className="text-[#5FA8D3] dark:text-primary-400 mt-0.5" size={18} />
              <p className="text-sm text-[#5E81A2] dark:text-slate-400 leading-relaxed">
                Vérifiez soigneusement l’adresse e-mail et le rôle avant de
                valider la création du compte.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Link to="/admin/users">
                <Button type="button" variant="secondary">
                  Annuler
                </Button>
              </Link>

              <Button
                type="submit"
                disabled={loading}
                className="min-w-[180px] flex items-center justify-center"
              >
                {loading ? "Création..." : "Ajouter l'utilisateur"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Message */}
        {message && (
          <div
            className={`p-4 rounded-xl border text-sm font-medium ${
              message.toLowerCase().includes("erreur")
                ? "bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-800 text-rose-600 dark:text-rose-400"
                : "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AddUser;