import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../../services/api";

function DeleteUser() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get(`/users/${id}`);
        setUser(response.data);
      } catch (error) {
        setMessage("Erreur lors du chargement de l'utilisateur");
      }
    };

    fetchUser();
  }, [id]);

  const handleDelete = async () => {
    try {
      const response = await api.delete(`/users/${id}`);
      setMessage(response.data.message);

      setTimeout(() => {
        navigate("/admin/users");
      }, 1000);
    } catch (error) {
      setMessage(error.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  return (
    <div style={{ padding: "40px" }}>
      <h2>Supprimer un utilisateur</h2>

      {message && <p>{message}</p>}

      {user && (
        <div style={{ marginTop: "20px" }}>
          <p><strong>ID :</strong> {user.id}</p>
          <p><strong>Nom :</strong> {user.nom}</p>
          <p><strong>Email :</strong> {user.email}</p>
          <p><strong>Rôle :</strong> {user.role}</p>

          <p style={{ marginTop: "20px", color: "red" }}>
            Voulez-vous vraiment supprimer cet utilisateur ?
          </p>

          <button onClick={handleDelete}>Confirmer la suppression</button>

          <Link to="/admin/users" style={{ marginLeft: "10px" }}>
            <button>Annuler</button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default DeleteUser;