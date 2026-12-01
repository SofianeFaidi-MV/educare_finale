"""
Gère l’attribution des badges et récompenses pédagogiques d’EDUCARE.
Évalue les réalisations de l’apprenant en fonction de sa participation,
de sa progression et de son engagement dans les activités d’apprentissage.
"""

def compute_badges(
    questions_count: int,
    exercises_done: int,
    study_time_seconds: int,
    unlocked_concepts: int,
):
    badges = []

    if questions_count >= 1:
        badges.append("Premier pas")

    if questions_count >= 10:
        badges.append("Curieux")

    if questions_count >= 20:
        badges.append("Explorateur")

    if exercises_done >= 5:
        badges.append("Pratique")

    if exercises_done >= 20:
        badges.append("Expert")

    if study_time_seconds >= 1800:
        badges.append("Persévérant")

    if unlocked_concepts >= 5:
        badges.append("Maître du parcours")

    return badges