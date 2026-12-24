<?php
// Formulaire de contact Cap Habitat 26-07 — hébergement OVH (fonction mail() de PHP)
// Adresse qui reçoit les messages :
$destinataire = 'contact@cap-habitat2607.fr';
// Adresse d'envoi : doit être une adresse de VOTRE domaine (exigence OVH)
$expediteur   = 'contact@cap-habitat2607.fr';

header('Content-Type: text/plain; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('Méthode non autorisée'); }

// ---------- Protection contre les robots (message ignoré sans rien dire) ----------
// 1. Piège à robots : ce champ invisible doit rester vide
if (!empty($_POST['site_web'])) { exit('OK'); }
// 2. Rapidité : un humain met plus de 5 secondes à remplir le formulaire ;
//    sans cette durée (mesurée par main.js), l'envoi vient d'un robot
if (isset($_POST['duree'])) { $ecoule = (int)$_POST['duree']; }
elseif (!empty($_POST['t0'])) { $ecoule = (int)(microtime(true) * 1000) - (int)$_POST['t0']; } // ancienne version encore en cache
else { exit('OK'); }
if ($ecoule < 5000) { exit('OK'); }
// 3. Pas plus de 3 messages par heure depuis la même connexion
$fic = sys_get_temp_dir() . '/caph_' . md5($_SERVER['REMOTE_ADDR'] ?? '') . '.txt';
$envois = array_filter(explode(',', @file_get_contents($fic) ?: ''), fn($x) => $x !== '' && (int)$x > time() - 3600);
//    (le visiteur est prévenu et invité à téléphoner : aucun message perdu en silence)
if (count($envois) >= 3) { http_response_code(429); exit('Trop de messages'); }

function propre($v) { return trim(str_replace(["\r", "\n"], ' ', strip_tags($v ?? ''))); }

$nom       = propre($_POST['nom'] ?? '');
$telephone = propre($_POST['telephone'] ?? '');
$email     = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$projet    = propre($_POST['projet'] ?? '');
$message   = trim(strip_tags($_POST['message'] ?? ''));

if (mb_strlen($message) > 10000) { $message = mb_substr($message, 0, 10000); }
if ($nom === '' || !$email || $telephone === '' || mb_strlen($message) < 100) { http_response_code(400); exit('Champs manquants'); }

// ---------- Tri du démarchage (le message arrive quand même, mais marqué) ----------
// Un message qui ressemble à de la prospection commerciale reçoit « [DÉMARCHAGE] »
// en début d'objet : une règle dans la boîte mail le range dans un dossier à part.
// Rien n'est supprimé : un vrai client mal classé reste récupérable.
$texte = mb_strtolower($nom . ' ' . $email . ' ' . $message);
$motsCles = [
  'référencement', 'referencement', 'seo', 'backlink', 'netlinking', 'google ads', 'adwords',
  'première page de google', 'premiere page de google', 'visibilité en ligne', 'visibilite en ligne',
  'agence web', 'agence de communication', 'agence digitale', 'création de site', 'creation de site',
  'refonte de votre site', 'refonte du site', 'votre site internet', 'votre site web',
  'réseaux sociaux', 'reseaux sociaux', 'community manager', 'marketing', 'prospection',
  'génération de leads', 'generation de leads', 'leads qualifiés', 'leads qualifies', 'mandats exclusifs',
  'taux de conversion', 'chiffre d\'affaires', 'rendez-vous qualifiés', 'rendez-vous qualifies',
  'partenariat', 'collaboration', 'offre spéciale', 'offre speciale', 'sans engagement',
  'audit gratuit', 'devis gratuit', 'démonstration', 'demonstration', 'chatbot', 'intelligence artificielle',
  'automatisation', 'newsletter', 'emailing', 'e-mailing', 'influence', 'vidéo drone', 'video drone',
  'linkedin', 'tiktok', 'growth', 'webinar', 'cpf', 'formation offerte',
  'website', 'ranking', 'traffic', 'crypto', 'bitcoin', 'casino', 'loan', 'investment opportunity',
];
$score = 0;
foreach ($motsCles as $m) { if (mb_strpos($texte, $m) !== false) { $score++; } }
if (preg_match('~https?://|www\.~i', $message)) { $score += 1; }                   // lien dans le message (seul, ne suffit pas)
if (preg_match('/\p{Cyrillic}|\p{Han}/u', $message)) { $score += 3; }              // alphabet étranger
if (preg_match_all('/\b(the|your|you|we|our|and|business|services)\b/i', $message) >= 4) { $score += 3; } // message en anglais
$demarchage = $score >= 2;
$prefixe = $demarchage ? '[DÉMARCHAGE] ' : '';

$sujet = '=?UTF-8?B?' . base64_encode($prefixe . 'Site web — ' . $projet . ' — ' . $nom) . '?=';
$corps = "Nouveau message depuis cap-habitat2607.fr\n\n"
       . "Nom : $nom\nTéléphone : $telephone\nE-mail : $email\nProjet : $projet\n\n"
       . "Message :\n$message\n";

$entetes = "From: Cap Habitat 26-07 <$expediteur>\r\n"
         . "Reply-To: $email\r\n"
         . "MIME-Version: 1.0\r\n"
         . "Content-Type: text/plain; charset=UTF-8\r\n";

if (mail($destinataire, $sujet, $corps, $entetes)) {
  $envois[] = time();
  @file_put_contents($fic, implode(',', $envois));
  echo 'OK';
}
else { http_response_code(500); echo 'Erreur'; }
