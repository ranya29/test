import { useState, useRef } from "react";
import { AdminLayout } from "../components/layout/AdminLayout";
import { UserCircle, Camera, Save, Trash2, Pencil } from "lucide-react";
import { validatePassword } from "../utils/validation";
import api from "../services/api";

// Clé localStorage isolée par utilisateur
const photoKey = (userId) => `photo_user_${userId}`;

function SupervisorProfile() {
  const savedUser = JSON.parse(localStorage.getItem("user"));
  const userId = savedUser?.id;

  const [nom, setNom] = useState(savedUser?.nom || "");
  const [email] = useState(savedUser?.email || "");
  const [role] = useState(savedUser?.role || "");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [preview, setPreview] = useState(
    userId ? localStorage.getItem(photoKey(userId)) || "" : ""
  );
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  // ── Photo handlers ──────────────────────────────────────────────────────
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file || !userId) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setPreview(dataUrl);
      localStorage.setItem(photoKey(userId), dataUrl);
      // Dispatch event so Navbar re-renders immediately
      window.dispatchEvent(new Event("user-photo-updated"));
    };
    reader.readAsDataURL(file);

    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  const handlePhotoDelete = () => {
    if (!userId) return;
    setPreview("");
    localStorage.removeItem(photoKey(userId));
    window.dispatchEvent(new Event("user-photo-updated"));
  };

  // ── Form submit ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Validation des mots de passe
    if (newPassword || oldPassword || confirmPassword) {
      if (!oldPassword) {
        setError("Veuillez saisir votre ancien mot de passe.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("Le nouveau mot de passe et la confirmation ne correspondent pas.");
        return;
      }
      
      // Validation du mot de passe selon la complexité système
      const validation = validatePassword(newPassword);
      if (!validation.isValid) {
        setError(`Erreur : ${validation.message}`);
        return;
      }
    }

    try {
      const response = await api.put(
        "/profile",
        { 
          nom, 
          old_password: oldPassword, 
          new_password: newPassword 
        }
      );
      localStorage.setItem("user", JSON.stringify(response.data.user));
      setSuccess(true);
      // Reset password fields
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Erreur mise à jour profil:", err);
      const errorMsg = err.response?.data?.message || "Erreur lors de la mise à jour du profil.";
      setError(`${errorMsg}${err.response ? ` (Status: ${err.response.status})` : ""}`);
    }
  };

  const avatarFallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(nom || role)}&background=1F3A5F&color=fff&bold=true&size=128`;

  return (
    <AdminLayout title="Mon Profil">
      <div className="max-w-3xl mx-auto w-full space-y-6 min-h-[calc(100vh-10rem)] flex flex-col justify-center pb-8">


        <div className="bg-white dark:bg-space-800 rounded-2xl shadow dark:shadow-none border border-[#E8F0F7] dark:border-space-700 p-8 space-y-8">

          {/* ── Photo section ── */}
          <div className="flex flex-col items-center gap-4">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-[#D6E6F2] dark:border-space-600 bg-[#F4F8FB] dark:bg-space-700">
                <img
                  src={preview || avatarFallback}
                  alt="Profil"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Hover overlay */}
              <div
                className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={22} className="text-white" />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              {/* Add / Edit */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F3A5F] dark:text-slate-200 bg-[#F4F8FB] dark:bg-space-700 border border-[#DCE7F0] dark:border-space-600 hover:border-[#5FA8D3] dark:hover:border-primary-500 hover:bg-[#E8F0F7] dark:hover:bg-space-600 transition-all duration-200"
              >
                {preview ? (
                  <><Pencil size={13} /> Modifier la photo</>
                ) : (
                  <><Camera size={13} /> Ajouter une photo</>
                )}
              </button>

              {/* Delete — only shown when a photo exists */}
              {preview && (
                <button
                  type="button"
                  onClick={handlePhotoDelete}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-all duration-200"
                >
                  <Trash2 size={13} /> Supprimer
                </button>
              )}
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          {/* ── Divider ── */}
          <div className="border-t border-[#EEF4F8] dark:border-space-700" />

          {/* ── Form ── */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#1F3A5F] dark:text-slate-300 mb-2">
                  Nom
                </label>
                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="w-full px-4 py-3 border border-[#DCE7F0] dark:border-space-700 rounded-xl bg-[#F9FCFF] dark:bg-space-900 text-[#1F3A5F] dark:text-slate-200 outline-none focus:border-[#5FA8D3] dark:focus:border-primary-500 focus:ring-2 focus:ring-[#5FA8D3]/20 dark:focus:ring-primary-500/20 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1F3A5F] dark:text-slate-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-4 py-3 border border-[#DCE7F0] dark:border-space-700 rounded-xl bg-gray-100 dark:bg-space-900 text-gray-400 dark:text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#1F3A5F] dark:text-slate-300 mb-2">
                Rôle
              </label>
              <input
                type="text"
                value={role}
                disabled
                className="w-full px-4 py-3 border border-[#DCE7F0] dark:border-space-700 rounded-xl bg-gray-100 dark:bg-space-900 text-gray-400 dark:text-slate-500 cursor-not-allowed capitalize"
              />
            </div>

            <div className="pt-4 border-t border-[#EEF4F8] dark:border-space-700">
              <h3 className="text-lg font-bold text-[#1F3A5F] dark:text-white mb-4">Changer le mot de passe</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#1F3A5F] dark:text-slate-300 mb-2">
                    Ancien mot de passe
                  </label>
                  <input
                    type="password"
                    placeholder="Saisissez votre mot de passe actuel"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-[#DCE7F0] dark:border-space-700 rounded-xl bg-[#F9FCFF] dark:bg-space-900 text-[#1F3A5F] dark:text-slate-200 outline-none focus:border-[#5FA8D3] dark:focus:border-primary-500 focus:ring-2 focus:ring-[#5FA8D3]/20 dark:focus:ring-primary-500/20 transition"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-[#1F3A5F] dark:text-slate-300 mb-2">
                      Nouveau mot de passe
                    </label>
                    <input
                      type="password"
                      placeholder="Nouveau mot de passe"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 border border-[#DCE7F0] dark:border-space-700 rounded-xl bg-[#F9FCFF] dark:bg-space-900 text-[#1F3A5F] dark:text-slate-200 outline-none focus:border-[#5FA8D3] dark:focus:border-primary-500 focus:ring-2 focus:ring-[#5FA8D3]/20 dark:focus:ring-primary-500/20 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#1F3A5F] dark:text-slate-300 mb-2">
                      Confirmer le mot de passe
                    </label>
                    <input
                      type="password"
                      placeholder="Confirmez le mot de passe"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 border border-[#DCE7F0] dark:border-space-700 rounded-xl bg-[#F9FCFF] dark:bg-space-900 text-[#1F3A5F] dark:text-slate-200 outline-none focus:border-[#5FA8D3] dark:focus:border-primary-500 focus:ring-2 focus:ring-[#5FA8D3]/20 dark:focus:ring-primary-500/20 transition"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full bg-[#1F3A5F] dark:bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-[#3E6F97] dark:hover:bg-primary-500 transition-all duration-200 active:scale-95 mt-4"
            >
              <Save size={18} />
              Enregistrer les modifications
            </button>
          </form>

          {/* ── Feedback ── */}
          {success && (
            <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 font-medium text-sm">
              ✓ Profil modifié avec succès
            </div>
          )}
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-medium text-sm">
              {error}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default SupervisorProfile;