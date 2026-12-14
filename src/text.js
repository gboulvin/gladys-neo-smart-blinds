// Small helpers for the multi-language messages shown by the code.

/** Build a message in the four languages of the manifest. */
export const msg = (en, fr, de, es) => ({ en, fr, de, es });

export const MESSAGES = {
  notConfigured: msg(
    'Set the controller address in the configuration first.',
    "Renseignez d'abord l'adresse du contrôleur dans la configuration.",
    'Tragen Sie zuerst die Adresse des Controllers in der Konfiguration ein.',
    'Indique primero la dirección del controlador en la configuración.',
  ),
  online: msg(
    'The Neo controller answers.',
    'Le contrôleur Neo répond.',
    'Der Neo-Controller antwortet.',
    'El controlador Neo responde.',
  ),
  offline: msg(
    'The Neo controller does not answer: check its address and that it is powered on.',
    "Le contrôleur Neo ne répond pas : vérifiez son adresse et qu'il est allumé.",
    'Der Neo-Controller antwortet nicht: Prüfen Sie Adresse und Stromversorgung.',
    'El controlador Neo no responde: compruebe su dirección y que esté encendido.',
  ),
  sent: msg('Command sent.', 'Commande envoyée.', 'Befehl gesendet.', 'Comando enviado.'),
  noBlinds: msg(
    'No blind is configured.',
    "Aucun volet n'est configuré.",
    'Es ist kein Rollladen konfiguriert.',
    'No hay ninguna persiana configurada.',
  ),
};
