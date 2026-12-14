# Neo Smart Blinds

Neo Smart Blinds Rollläden und Jalousien: öffnen, schließen, Position

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store der externen Integrationen.
2. Suchen Sie **Neo Smart Blinds** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Die Integration spricht über Ihr Heimnetz mit Ihrem **Neo Smart Controller** (lokale HTTP-API, ohne Cloud und ohne Konto). Öffnen Sie den Tab **Konfiguration** und tragen Sie ein:

- **Controller-Adresse**: IP-Adresse oder Hostname des Controllers (geben Sie ihm im Router eine feste IP).
- **Controller-Port**: standardmäßig 8838.
- **Rollläden**: ein Rollladen pro Zeile (oder durch `;` getrennt) als `Name=Code`, z. B. `Wohnzimmer=123456.1`. Der Code besteht aus der Controller-ID, einem Punkt und dem Kanal des Rollladens. Beim Umbenennen bleibt das Gladys-Gerät erhalten, da der Code es identifiziert.

Speichern Sie und prüfen Sie mit **Verbindung testen**, ob der Controller antwortet.

## Verwendung

Öffnen Sie den Tab **Erkennung**: Jeder konfigurierte Rollladen erscheint als Gerät mit zwei Merkmalen, dem **Zustand** (öffnen / stoppen / schließen) und der **Position** (0 % geschlossen, 100 % offen). Fügen Sie sie Ihren Räumen und Dashboards hinzu.

Der Neo-Controller kennt die tatsächliche Position nicht: Gladys zeigt die zuletzt **befohlene** Position. Ein mit der Fernbedienung bewegter Rollladen wird nicht übernommen.

## Szenen und Dashboards

- **Auslöser** _Controller-Verbindung geändert_: wird ausgelöst, wenn der Controller nicht mehr oder wieder antwortet (Filter auf den Status; Variablen `status` und `host`). Der Controller wird jede Minute geprüft.
- **Aktion** _Rollladen öffnen, schließen oder stoppen_ und **Aktion** _Rollladenposition einstellen_ (0 bis 100). Beide liefern `sent`.
- **Widget** _Rollläden_: Live-Position der Rollläden (bis zu 4), Controller-Verbindung und die Tasten _Alle öffnen_ / _Alle stoppen_ / _Alle schließen_.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-neo-smart-blinds/issues).
