# Neo Smart Blinds

Neo Smart Blinds motorized blinds and shutters: open, close, position

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Neo Smart Blinds** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The integration talks to your **Neo Smart Controller** over your home network (local HTTP API, no cloud, no account). Open the **Configuration** tab and fill in:

- **Controller address**: the IP address or host name of the controller (give it a fixed IP in your router).
- **Controller port**: 8838 by default.
- **Blinds**: one blind per line (or separated by `;`), as `Name=code`, e.g. `Living room=123456.1`. The code is the controller id, a dot, then the channel of the blind. The same blind keeps its Gladys device if you rename it, because the code identifies it.

Save, then use **Test the connection** to check that the controller answers.

## Usage

Open the **Discovery** tab: each configured blind appears as a device with two features, the **state** (open / stop / close) and the **position** (0 % closed, 100 % open). Add them to your rooms and dashboards.

The Neo controller cannot tell where a blind really is: Gladys shows the position that was last **commanded**. A blind moved with its remote control is not reflected.

## Scenes and dashboards

- **Trigger** _Controller connection changed_: fires when the controller stops answering or answers again (filter on the status; variables `status` and `host`). The controller is checked every minute.
- **Action** _Open, close or stop a blind_, and **action** _Set a blind position_ (0 to 100). Both return `sent`.
- **Widget** _Blinds_: live position of the blinds (up to 4), connection of the controller, and _Open all_ / _Stop all_ / _Close all_ buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-neo-smart-blinds/issues).
