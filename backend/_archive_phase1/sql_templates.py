SQL_TEMPLATES = {
    # =========================================================
    # COMMANDES
    # =========================================================

    "orders_summary": {
        "description": "Résumé global des commandes",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT
            COUNT(*) AS total_commandes,

            SUM(CASE
                WHEN NULLIF(date_export, '1900-01-01') IS NOT NULL
                THEN 1 ELSE 0 END
            ) AS commandes_avec_date_export,

            SUM(CASE
                WHEN NULLIF(date_export, '1900-01-01') IS NULL
                THEN 1 ELSE 0 END
            ) AS commandes_sans_date_export,

            SUM(CASE
                WHEN NULLIF(date_export_prevue, '1900-01-01') IS NOT NULL
                 AND NULLIF(date_export, '1900-01-01') IS NOT NULL
                 AND NULLIF(date_export, '1900-01-01') > NULLIF(date_export_prevue, '1900-01-01')
                THEN 1 ELSE 0 END
            ) AS commandes_exportees_en_retard,

            SUM(CASE
                WHEN NULLIF(date_export_prevue, '1900-01-01') IS NOT NULL
                 AND NULLIF(date_export, '1900-01-01') IS NOT NULL
                 AND NULLIF(date_export, '1900-01-01') = NULLIF(date_export_prevue, '1900-01-01')
                THEN 1 ELSE 0 END
            ) AS commandes_exportees_a_temps,

            SUM(CASE
                WHEN NULLIF(date_export_prevue, '1900-01-01') IS NOT NULL
                 AND NULLIF(date_export, '1900-01-01') IS NOT NULL
                 AND NULLIF(date_export, '1900-01-01') < NULLIF(date_export_prevue, '1900-01-01')
                THEN 1 ELSE 0 END
            ) AS commandes_exportees_en_avance,

            SUM(CASE
                WHEN qte_planifiee_source IS NULL
                THEN 1 ELSE 0 END
            ) AS commandes_sans_quantite_planifiee
        FROM dim_commande
        """
    },

    "orders_by_client": {
        "description": "Commandes liées à un client",
        "required_entities": ["client_name"],
        "params_per_entity": {"client_name": 3},
        "sql": """
        SELECT TOP 50
    
            c.code_standard,
            c.semaine_export_prevue,
            c.semaine_export,
            j.nom_jalon,
            s.date_key AS date_dernier_mouvement_jalon,
            s.qte_entree_totale_jalon,
            s.qte_sortie_totale_jalon,
            s.reste_jalon,
            s.nb_mouvements_jalon,
            s.duree_jalon_heures,
            CASE
                WHEN s.reste_jalon > 0 THEN 'RESTE_POSITIF'
                WHEN s.reste_jalon = 0 THEN 'EQUILIBRE_ENTREE_SORTIE'
                WHEN s.reste_jalon < 0 THEN 'FLUX_MUTUALISE_POSSIBLE'
                ELSE 'INFORMATION_INDISPONIBLE'
            END AS interpretation_reste
        FROM dim_commande c
        LEFT JOIN fact_stock_jalon_commande s
            ON c.commande_key = s.commande_key
        LEFT JOIN dim_jalon j
            ON s.jalon_key = j.jalon_key
        WHERE c.reference_commande = ?
        ORDER BY s.date_key DESC, s.duree_jalon_heures DESC
        """
    },

    "orders_export_delay": {
        "description": "Commandes exportées en retard réel",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 50
            reference_commande,
            reference_client,
            qte_planifiee_source,
            NULLIF(date_export_prevue, '1900-01-01') AS date_export_prevue,
            NULLIF(date_export, '1900-01-01') AS date_export,
            DATEDIFF(
                DAY,
                NULLIF(date_export_prevue, '1900-01-01'),
                NULLIF(date_export, '1900-01-01')
            ) AS jours_retard_export
        FROM dim_commande
        WHERE NULLIF(date_export_prevue, '1900-01-01') IS NOT NULL
          AND NULLIF(date_export, '1900-01-01') IS NOT NULL
          AND NULLIF(date_export, '1900-01-01') > NULLIF(date_export_prevue, '1900-01-01')
        ORDER BY jours_retard_export DESC
        """
    },

    "orders_export_advance": {
        "description": "Commandes exportées en avance",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 50
            reference_commande,
            reference_client,
            qte_planifiee_source,
            NULLIF(date_export_prevue, '1900-01-01') AS date_export_prevue,
            NULLIF(date_export, '1900-01-01') AS date_export,
            DATEDIFF(
                DAY,
                NULLIF(date_export, '1900-01-01'),
                NULLIF(date_export_prevue, '1900-01-01')
            ) AS jours_avance_export
        FROM dim_commande
        WHERE NULLIF(date_export_prevue, '1900-01-01') IS NOT NULL
          AND NULLIF(date_export, '1900-01-01') IS NOT NULL
          AND NULLIF(date_export, '1900-01-01') < NULLIF(date_export_prevue, '1900-01-01')
        ORDER BY jours_avance_export DESC
        """
    },

    # =========================================================
    # RECEPTION
    # =========================================================

    "total_reception": {
        "description": "Quantité totale réceptionnée",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT
            SUM(qte_reception) AS total_reception,
            SUM(nb_receptions) AS nombre_receptions
        FROM fact_reception
        """
    },

  "reception_by_client": {
    "description": "Quantité réceptionnée pour un client précis",
    "required_entities": ["client_name"],
    "params_per_entity": {"client_name": 3},
    "sql": """
    SELECT
        c.nom_client,
        SUM(f.qte_reception) AS total_qte_reception,
        SUM(f.nb_receptions) AS total_nb_receptions
    FROM fact_reception f
    JOIN dim_client c
        ON f.client_key = c.client_key
    WHERE
        LOWER(c.nom_client) LIKE LOWER(?)
        OR LOWER(c.code_client) LIKE LOWER(?)
        OR LOWER(c.reference_client) LIKE LOWER(?)
    GROUP BY
        c.nom_client
    ORDER BY total_qte_reception DESC
    """
},



    # =========================================================
    # DEFAUTS QUALITE
    # =========================================================

    "top_defects": {
        "description": "Défauts les plus fréquents",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 20
            d.nom_defaut,
            d.categorie_defaut,
            d.type_ligne_vente,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_defaut d
            ON f.defaut_key = d.defaut_key
        GROUP BY
            d.nom_defaut,
            d.categorie_defaut,
            d.type_ligne_vente
        ORDER BY total_defauts DESC
        """
    },

    "lavage_defects_summary": {
        "description": "Défauts lavage les plus fréquents",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 20
            d.nom_defaut,
            d.categorie_defaut,
            d.type_ligne_vente,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_defaut d
            ON f.defaut_key = d.defaut_key
        WHERE d.type_ligne_vente = 'Lavage'
        GROUP BY
            d.nom_defaut,
            d.categorie_defaut,
            d.type_ligne_vente
        ORDER BY total_defauts DESC
        """
    },
"client_references": {
    "description": "Références client associées à un nom client",
    "required_entities": ["client_name"],
    "params_per_entity": {"client_name": 3},
    "sql": """
    SELECT DISTINCT
        c.nom_client,
        c.code_client,
        c.reference_client
    FROM dim_client c
    WHERE
        LOWER(c.nom_client) LIKE LOWER(?)
        OR LOWER(c.code_client) LIKE LOWER(?)
        OR LOWER(c.reference_client) LIKE LOWER(?)
    ORDER BY c.nom_client, c.reference_client
    """
},

"order_status": {
    "description": "État d'une commande par jalon",
    "required_entities": ["reference_commande"],
    "params_per_entity": {
        "reference_commande": 1
    },
    "param_modes": {
        "reference_commande": "exact"
    },
    "sql": """
        SELECT
            c.reference_commande,
            j.code_jalon,
            j.nom_jalon,
            f.qte_entree_totale_jalon,
            f.qte_sortie_totale_jalon,
            f.reste_jalon,
            f.nb_mouvements_jalon,
            f.duree_jalon_heures,
            c.date_export_prevue,
            c.date_export,
            d.date_complete AS date_dernier_mouvement
        FROM fact_stock_jalon_commande f
        JOIN dim_commande c
            ON f.commande_key = c.commande_key
        JOIN dim_jalon j
            ON f.jalon_key = j.jalon_key
        LEFT JOIN dim_date d
            ON f.date_key = d.date_key
        WHERE c.reference_commande = ?
        ORDER BY
            f.reste_jalon DESC,
            d.date_complete DESC
    """
},

"top_reception_clients": {
    "description": "Top clients par quantité réceptionnée",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
        c.nom_client,
        c.code_client,
        c.reference_client,
        SUM(f.qte_reception) AS total_qte_reception,
        SUM(f.nb_receptions) AS total_nb_receptions
    FROM fact_reception f
    JOIN dim_client c
        ON f.client_key = c.client_key
    GROUP BY
        c.nom_client,
        c.code_client,
        c.reference_client
    ORDER BY total_qte_reception DESC
    """
},
"late_orders": {
    "description": "Commandes en retard non soldées",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            c.reference_commande,
            c.reference_client,
            c.qte_planifiee_source,
            c.ligne_soldee,
            c.date_export_prevue,
            c.date_export
        FROM dim_commande c
        WHERE
            c.ligne_soldee = 0
            AND c.date_export_prevue IS NOT NULL
            AND c.date_export_prevue < CAST(GETDATE() AS date)
        ORDER BY c.date_export_prevue ASC
    """
},
"critical_orders": {
    "description": "Commandes critiques selon reste jalon et durée",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            c.reference_commande,
            c.reference_client,
            c.qte_planifiee_source,
            c.ligne_soldee,
            c.date_export_prevue,
            c.date_export,
            MAX(f.reste_jalon) AS reste_jalon_max,
            MAX(f.duree_jalon_heures) AS duree_jalon_max,
            SUM(f.nb_mouvements_jalon) AS total_mouvements
        FROM dim_commande c
        JOIN fact_stock_jalon_commande f
            ON c.commande_key = f.commande_key
        WHERE
            c.ligne_soldee = 0
            OR f.reste_jalon > 500
            OR f.duree_jalon_heures > 200
            OR (
                c.date_export_prevue IS NOT NULL
                AND c.date_export_prevue < CAST(GETDATE() AS date)
                AND ISNULL(c.ligne_soldee, 0) = 0
            )
        GROUP BY
            c.reference_commande,
            c.reference_client,
            c.qte_planifiee_source,
            c.ligne_soldee,
            c.date_export_prevue,
            c.date_export
        ORDER BY
            reste_jalon_max DESC,
            duree_jalon_max DESC
    """
},
"blocked_jalons": {
    "description": "Jalons avec fort reste ou forte durée",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            j.code_jalon,
            j.nom_jalon,
            SUM(f.reste_jalon) AS total_reste,
            AVG(f.duree_jalon_heures) AS duree_moyenne,
            SUM(f.nb_mouvements_jalon) AS total_mouvements,
            COUNT(DISTINCT f.commande_key) AS nb_commandes
        FROM fact_stock_jalon_commande f
        JOIN dim_jalon j
            ON f.jalon_key = j.jalon_key
        WHERE
            f.reste_jalon > 0
        GROUP BY
            j.code_jalon,
            j.nom_jalon
        HAVING
            SUM(f.reste_jalon) > 100
            OR AVG(f.duree_jalon_heures) > 100
        ORDER BY
            total_reste DESC,
            duree_moyenne DESC
    """
},
"top_clients_defects": {
    "description": "Clients avec le plus de défauts",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            c.nom_client,
            c.reference_client,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_client c
            ON f.client_key = c.client_key
        GROUP BY
            c.nom_client,
            c.reference_client
        ORDER BY
            total_defauts DESC
    """
},
"total_wip": {
    "description": "Quantité totale en encours WIP",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT
            j.nom_jalon,
            SUM(s.qte_restante) AS total_qte_encours
        FROM fact_stock_jalon_commande s, dim_jalon j
        WHERE s.qte_restante > 0 AND s.jalon_key = j.jalon_key
    """
},
"top_defect_workshops": {
    "description": "Ateliers avec le plus de défauts",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            a.nom_atelier,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_atelier a
            ON f.atelier_key = a.atelier_key
        GROUP BY a.nom_atelier
        ORDER BY total_defauts DESC
    """
},

"top_defect_category": {
    "description": "Catégories de défauts les plus fréquentes",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            d.categorie_defaut,
            d.type_ligne_vente,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_defaut d
            ON f.defaut_key = d.defaut_key
        GROUP BY
            d.categorie_defaut,
            d.type_ligne_vente
        ORDER BY total_defauts DESC
    """
},

"top_operators": {
    "description": "Opérateurs avec le plus de réceptions",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            o.matricule,
            SUM(f.qte_reception) AS total_qte_reception,
            SUM(f.nb_receptions) AS total_nb_receptions
        FROM fact_reception f
        JOIN dim_operateur o
            ON f.operateur_key = o.operateur_key
        GROUP BY o.matricule
        ORDER BY total_nb_receptions DESC
    """
},

"daily_reception": {
    "description": "Quantité réceptionnée aujourd’hui",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT
            SUM(f.qte_reception) AS total_qte_reception,
            SUM(f.nb_receptions) AS total_nb_receptions
        FROM fact_reception f
        JOIN dim_date d
            ON f.date_key = d.date_key
        WHERE d.date_complete = CAST(GETDATE() AS date)
    """
},

"high_wip_jalon": {
    "description": "Jalon avec le plus grand encours",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 20
            j.nom_jalon,
            SUM(CASE WHEN f.reste_jalon > 0 THEN f.reste_jalon ELSE 0 END) AS reste_positif_total,
            AVG(NULLIF(f.duree_jalon_heures, 0)) AS duree_moyenne_heures,
            MAX(f.duree_jalon_heures) AS duree_max_heures,
            COUNT(*) AS nb_lignes
        FROM fact_stock_jalon_commande f
        JOIN dim_jalon j
            ON f.jalon_key = j.jalon_key
        WHERE f.reste_jalon > 0
        GROUP BY j.nom_jalon
        ORDER BY reste_positif_total DESC
    """
},

"unsold_orders": {
    "description": "Commandes non soldées",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 50
            c.reference_commande,
            c.reference_client,
            c.qte_planifiee_source,
            c.ligne_soldee,
            c.date_export_prevue,
            c.date_export
        FROM dim_commande c
        WHERE ISNULL(c.ligne_soldee, 0) = 0
        ORDER BY c.date_export_prevue ASC
    """
},

"weekly_exports": {
    "description": "Commandes prévues pour export cette semaine",
    "required_entities": [],
    "params_per_entity": {},
    "sql": """
        SELECT TOP 50
            c.reference_commande,
            c.reference_client,
            c.qte_planifiee_source,
            c.ligne_soldee,
            c.date_export_prevue,
            c.date_export,
            c.semaine_export_prevue
        FROM dim_commande c
        WHERE c.semaine_export_prevue = DATEPART(WEEK, GETDATE())
        ORDER BY c.date_export_prevue ASC
    """
},

"reception_by_operator": {
    "description": "Quantité réceptionnée par opérateur ou clé opérateur",
    "required_entities": ["operator"],
    "params_per_entity": {"operator": 2},
    "param_modes": {"operator": "exact"},
    "sql": """
    SELECT
        o.operateur_key,
        o.matricule,
        SUM(f.qte_reception) AS total_qte_reception,
        SUM(f.nb_receptions) AS total_nb_receptions
    FROM fact_reception f
    JOIN dim_operateur o
        ON f.operateur_key = o.operateur_key
    WHERE
        o.matricule = ?
        OR CAST(o.operateur_key AS VARCHAR(50)) = ?
    GROUP BY
        o.operateur_key,
        o.matricule
    ORDER BY total_qte_reception DESC
    """
},
"reception_by_reference_client": {
    "description": "Quantité réceptionnée pour une référence client précise",
    "required_entities": ["reference_client"],
    "params_per_entity": {"reference_client": 1},
    "param_modes": {"reference_client": "exact"},
    "sql": """
    SELECT
        c.nom_client,
        c.code_client,
        c.reference_client,
        SUM(f.qte_reception) AS total_qte_reception,
        SUM(f.nb_receptions) AS total_nb_receptions
    FROM fact_reception f
    JOIN dim_client c
        ON f.client_key = c.client_key
    WHERE c.reference_client = ?
    GROUP BY
        c.nom_client,
        c.code_client,
        c.reference_client
    """
},




    "defects_by_client": {
        "description": "Défauts qualité pour un client",
        "required_entities": ["client_name"],
        "params_per_entity": {"client_name": 3},
        "sql": """
        SELECT
            c.nom_client,
            c.code_client,
            c.reference_client,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_client c
            ON f.client_key = c.client_key
        WHERE
            LOWER(c.nom_client) LIKE LOWER(?)
            OR LOWER(c.code_client) LIKE LOWER(?)
            OR LOWER(c.reference_client) LIKE LOWER(?)
        GROUP BY
            c.nom_client,
            c.code_client,
            c.reference_client
        ORDER BY total_defauts DESC
        """
    },
    
    "wip_by_client": {
    "description": "Encours WIP historique par client",
    "required_entities": ["client_name"],
    "params_per_entity": {"client_name": 3},
    "sql": """
     SELECT
        c.nom_client,
        c.reference_client,
        j.nom_jalon,
        SUM(CASE WHEN f.reste_jalon > 0 THEN f.reste_jalon ELSE 0 END) AS reste_positif_total,
        AVG(NULLIF(f.duree_jalon_heures, 0)) AS duree_moyenne_heures,
        MAX(f.duree_jalon_heures) AS duree_max_heures
    FROM fact_stock_jalon_commande f
    JOIN dim_client c ON f.client_key = c.client_key
    JOIN dim_jalon j ON f.jalon_key = j.jalon_key
    WHERE
        LOWER(c.nom_client) LIKE LOWER(?)
        OR LOWER(c.code_client) LIKE LOWER(?)
        OR LOWER(c.reference_client) LIKE LOWER(?)
    GROUP BY
        c.nom_client,
        c.reference_client,
        j.nom_jalon
    ORDER BY reste_positif_total DESC
    """
},
    
    
    "defects_by_atelier": {
        "description": "Défauts qualité par atelier",
        "required_entities": ["atelier"],
        "params_per_entity": {"atelier": 1},
        "sql": """
        SELECT
            a.nom_atelier,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_atelier a
            ON f.atelier_key = a.atelier_key
        WHERE LOWER(a.nom_atelier) LIKE LOWER(?)
        GROUP BY a.nom_atelier
        ORDER BY total_defauts DESC
        """
    },

    "lavage_defects_by_client": {
        "description": "Défauts lavage pour un client",
        "required_entities": ["client_name"],
        "params_per_entity": {"client_name": 3},
        "sql": """
        SELECT
            c.nom_client,
            c.code_client,
            c.reference_client,
            d.nom_defaut,
            d.categorie_defaut,
            SUM(f.qte_defaut) AS total_defauts
        FROM fact_defauts f
        JOIN dim_client c
            ON f.client_key = c.client_key
        JOIN dim_defaut d
            ON f.defaut_key = d.defaut_key
        WHERE
            d.type_ligne_vente = 'Lavage'
            AND (
                LOWER(c.nom_client) LIKE LOWER(?)
                OR LOWER(c.code_client) LIKE LOWER(?)
                OR LOWER(c.reference_client) LIKE LOWER(?)
            )
        GROUP BY
            c.nom_client,
            c.code_client,
            c.reference_client,
            d.nom_defaut,
            d.categorie_defaut
        ORDER BY total_defauts DESC
        """
    },

    # =========================================================
    # WIP / JALONS / FLUX
    # =========================================================

    
    "wip_by_jalon": {
        "description": "Encours WIP historique par jalon",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 20
            j.nom_jalon,
            SUM(f.qte_encours) AS total_encours_historique
        FROM fact_mouvement_wip f
        JOIN dim_jalon j
            ON f.jalon_key = j.jalon_key
        GROUP BY j.nom_jalon
        ORDER BY total_encours_historique DESC
        """
    },

    "slow_jalons": {
        "description": "Jalons avec durée moyenne élevée",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 20
            j.nom_jalon,
            AVG(NULLIF(f.duree_jalon_heures, 0)) AS duree_moyenne_heures,
            MAX(f.duree_jalon_heures) AS duree_max_heures,
            COUNT(*) AS nb_passages
        FROM fact_stock_jalon_commande f
        JOIN dim_jalon j
            ON f.jalon_key = j.jalon_key
        WHERE f.duree_jalon_heures > 0
        GROUP BY j.nom_jalon
        ORDER BY duree_moyenne_heures DESC
        """
    },

    "blocked_jalons": {
        "description": "Jalons avec restes positifs élevés",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 20
            j.nom_jalon,
            SUM(CASE WHEN f.reste_jalon > 0 THEN f.reste_jalon ELSE 0 END) AS reste_positif_total,
            AVG(NULLIF(f.duree_jalon_heures, 0)) AS duree_moyenne_heures,
            MAX(f.duree_jalon_heures) AS duree_max_heures,
            COUNT(*) AS nb_lignes
        FROM fact_stock_jalon_commande f
        JOIN dim_jalon j
            ON f.jalon_key = j.jalon_key
        WHERE f.reste_jalon > 0
        GROUP BY j.nom_jalon
        ORDER BY reste_positif_total DESC, duree_max_heures DESC
        """
    },

    "flux_mutualises": {
        "description": "Flux mutualisés avec reste négatif",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT TOP 50
            c.reference_commande,
            c.reference_client,
            j.nom_jalon,
            f.qte_entree_totale_jalon,
            f.qte_sortie_totale_jalon,
            f.reste_jalon,
            f.nb_mouvements_jalon,
            f.duree_jalon_heures
        FROM fact_stock_jalon_commande f
        JOIN dim_commande c
            ON f.commande_key = c.commande_key
        JOIN dim_jalon j
            ON f.jalon_key = j.jalon_key
        WHERE f.reste_jalon < 0
        ORDER BY f.reste_jalon ASC
        """
    },

    # =========================================================
    # KPI GLOBAUX
    # =========================================================

    "global_kpis": {
        "description": "Indicateurs globaux DWH",
        "required_entities": [],
        "params_per_entity": {},
        "sql": """
        SELECT
            (SELECT COUNT(*) FROM dim_commande) AS total_commandes,

            (SELECT SUM(qte_reception)
             FROM fact_reception) AS total_reception,

            (SELECT SUM(qte_defaut)
             FROM fact_defauts) AS total_defauts,

            (SELECT SUM(f.qte_defaut)
             FROM fact_defauts f
             JOIN dim_defaut d ON f.defaut_key = d.defaut_key
             WHERE d.type_ligne_vente = 'Lavage') AS total_defauts_lavage,

            (SELECT COUNT(*)
             FROM fact_stock_jalon_commande
             WHERE reste_jalon < 0) AS nb_flux_mutualises
        """
    }
}