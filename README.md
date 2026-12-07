# Hibernate Switch

A GNOME Shell extension that adds **Hibernate** to the power-off submenu, right after **Suspend**.

Choosing it runs `pkexec /usr/bin/systemctl hibernate`. GNOME Shell shows its native password dialog (no terminal involved) and, if hibernation fails to start, reports it with a notification.

## Requirements

- GNOME Shell 50
- polkit (`/usr/bin/pkexec`)
- Hibernation configured and supported by the kernel (swap large enough and a `resume=` parameter)

## Install

```bash
./install.sh
```

It packs the extension, installs it for the current user and enables it. On Wayland, log out and back in the first time.

To reload it after editing:

```bash
gnome-extensions disable hibernate-switch@psantoss26
gnome-extensions enable hibernate-switch@psantoss26
```

## Notes

The extension finds the power-off submenu through GNOME Shell internals, so a GNOME update may require adapting that integration.

## License

[MIT](LICENSE)
