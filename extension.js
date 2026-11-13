import Gio from 'gi://Gio';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

export default class HibernateSwitchExtension extends Extension {
    enable() {
        const quickSettings = Main.panel.statusArea.quickSettings;
        this._menu = quickSettings?._system?._systemItem?.menu ?? null;

        if (!this._menu) {
            console.error(`${this.uuid}: no se encontró el submenú de apagado de GNOME.`);
            Main.notify('Hibernate Switch',
                'No se encontró el menú de apagado. Comprueba la compatibilidad con esta versión de GNOME.');
            return;
        }

        this._item = new PopupMenu.PopupMenuItem(this.gettext('Hibernar'));
        this._item.connect('activate', () => this._hibernate());
        this._menu.addMenuItem(this._item, 1);
    }

    disable() {
        this._item?.destroy();
        this._item = null;
        this._menu = null;
    }

    _hibernate() {
        this._menu?.close();

        try {
            // Ubuntu deniega org.freedesktop.login1.hibernate por polkit, así que
            // se ejecuta como root con pkexec. El agente polkit de GNOME Shell
            // muestra su diálogo nativo de contraseña, sin abrir ninguna terminal.
            const proc = Gio.Subprocess.new(
                ['/usr/bin/pkexec', '/usr/bin/systemctl', 'hibernate'],
                Gio.SubprocessFlags.STDERR_PIPE);

            proc.communicate_utf8_async(null, null, (p, res) => {
                try {
                    const [, , stderr] = p.communicate_utf8_finish(res);
                    const status = p.get_exit_status();
                    // 126: diálogo cancelado; 127: no autorizado.
                    if (status === 0 || status === 126)
                        return;
                    const detail = stderr?.trim() || `código ${status}`;
                    console.error(`${this.uuid}: no se pudo hibernar: ${detail}`);
                    Main.notify('No se pudo hibernar', detail);
                } catch (error) {
                    console.error(`${this.uuid}: error esperando a la hibernación: ${error.message}`);
                }
            });
        } catch (error) {
            console.error(`${this.uuid}: no se pudo lanzar la hibernación: ${error.message}`);
            Main.notify('No se pudo hibernar', error.message);
        }
    }
}
