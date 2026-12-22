<div style="float: left;margin-right:10pt;">

![](assets/app_icon_256.png){width=256}

</div>

# TransferJaguar User Guide

**Version 1.3.0**

TransferJaguar is a cross-platform, dual-pane file manager for moving files to and from remote servers on Linux, macOS, and Windows. It was built for slow, high-latency links such as VPNs, where SMB and AFP file sharing crawl. It speaks SFTP (SSH), WebDAV, FTP/FTPS, Dropbox, OneDrive, and Google Drive, and it adds a streaming transfer engine, resume, optional compression, and optional rsync delta transfers.

---

<div style="clear: left;">

## Table of Contents

- [Getting Started](#getting-started)
- [Why SFTP?](#why-sftp)
- [The Main Window](#the-main-window)
- [Menus](#menus)
- [Connecting to Servers](#connecting-to-servers)
- [Protocols](#protocols)
- [Browsing Files](#browsing-files)
- [File Operations](#file-operations)
- [Changing Permissions (chmod)](#changing-permissions-chmod)
- [Transferring Files](#transferring-files)
- [The Transfer Queue](#the-transfer-queue)
- [Conflict Handling](#conflict-handling)
- [Settings](#settings)
- [Keyboard and Mouse Shortcuts](#keyboard-and-mouse-shortcuts)
- [Security and Privacy](#security-and-privacy)
- [File Locations](#file-locations)
- [Platform Support](#platform-support)
- [Troubleshooting](#troubleshooting)
- [License Key](#license-key)
- [License](#license)

</div>

---

## Getting Started

When you launch TransferJaguar, the window opens with your saved sites in a sidebar on the left, your **local** files in the left pane, and an empty **remote** pane on the right that says "Connect to a site to browse remote files here." A **Transfers** panel runs along the bottom. If you have no license key, a small purchase splash appears first (see [License Key](#license-key)).

![Main window after launch, before connecting](assets/main_window_disconnected.png)

*Screenshot setup: a fresh settings file with one or two fake sites already saved (for example "Demo SFTP" with `demo@sftp.example.com:22`), and the local pane showing a folder of sample files from `/Volumes/Public` or `/Users/Shared/Gutenberg`.*

To move your first file:

1. Click the **+** button at the top of the **Sites** sidebar to open the **New Site** dialog.
2. Choose a **Protocol**, give the site a **Name**, and fill in the host and login details. See [Connecting to Servers](#connecting-to-servers).
3. Click **Test Connection** to check the settings, then **Save**.
4. Double-click the site in the sidebar (or click its **Connect** icon). The remote pane fills with the server's start directory.
5. Select files in one pane and drag them to the other pane, or click the **Upload** / **Download** button. The transfer appears in the **Transfers** panel.

---

## Why SFTP?

File-sharing protocols such as SMB/CIFS and AFP are chatty and latency-sensitive. Every metadata lookup and lock is a round trip, so they slow to a crawl over a VPN. SFTP runs over a single SSH connection and tolerates latency far better. TransferJaguar adds a streaming transfer engine, resume of interrupted transfers, and optional compression, so moving files over a slow link stays responsive.

---

## The Main Window

The window has three areas. Its minimum size is 820 × 520 pixels. TransferJaguar remembers the window size and position between launches.

![The main window with both panes connected](assets/main_window_connected.png)

*Screenshot setup: connect to a test SFTP server that holds a few sample folders (for example copies of `Manuals` and `Fonts` from `/Volumes/Public`). Show a few transfers in the queue.*

### Sites Sidebar

The left sidebar lists your saved sites. Each entry shows the site name and a second line that identifies the target:

- SFTP and FTP sites show `username@host:port`.
- WebDAV sites show the WebDAV URL.
- Dropbox, OneDrive, and Google Drive sites show the connected account name.

Click the **+** (**New site**) button in the sidebar header to add a site. When you hover over a site, three icon buttons appear:

| Button | Action |
|--------|--------|
| **Connect** | Connects to the site. Double-clicking the site name does the same. |
| **Edit site** | Opens the site in the **Edit Site** dialog. |
| **Delete site** | Asks for confirmation, then removes the site and its stored credentials. |

The site that is currently connected is highlighted.

### Header Bar

The header above the panes shows the program name. While connected it also shows the server (`username@host`, the WebDAV URL, or the cloud account), a **Disconnect** button, and, during an automatic reconnect, a **reconnecting…** indicator. The **Settings** gear button at the far right opens the [Settings](#settings) dialog.

### The Two Panes

The **Local** pane (left) shows your computer. It starts in your home folder. The **Remote** pane (right) is titled **Remote — *site name*** and shows the server. Each pane has its own toolbar, path bar, optional directory tree, and file list. See [Browsing Files](#browsing-files).

### Transfers Panel

The panel at the bottom lists every transfer, newest first, with progress and controls. See [The Transfer Queue](#the-transfer-queue).

### Toasts

Short messages (errors, "Reconnected.", and notices such as "rsync failed, using the built-in transfer") appear briefly as a toast near the bottom of the window and disappear after about four seconds.

### Tooltips

Every toolbar icon shows an immediate tooltip when you hover over it. Disabled buttons show a tooltip that explains why the action is not available (for example, "Permissions aren't supported for this protocol").

---

## Menus

TransferJaguar uses a native application menu. On macOS the application menu is named **TransferJaguar**. On Windows and Linux the same items appear in the **File** and **Help** menus.

### TransferJaguar Menu (macOS)

| Item | Shortcut | Description |
|------|----------|-------------|
| **About TransferJaguar** | | Shows the About window with the version, the Electron version, and links to the website and the GitHub issue tracker. If the app is licensed, it also thanks you for donating. |
| **Settings…** | ⌘, | Opens the [Settings](#settings) dialog. |
| **License Key…** | | Opens the [License Key](#license-key) dialog. |
| **Hide TransferJaguar** | ⌘H | Hides the app. |
| **Quit TransferJaguar** | ⌘Q | Quits the app. If transfers are in progress, you are asked to confirm first. |

### File Menu

| Item | Shortcut | Description |
|------|----------|-------------|
| **Settings** (Windows/Linux only) | Ctrl+, | Opens the [Settings](#settings) dialog. |
| **License Key…** (Windows/Linux only) | | Opens the [License Key](#license-key) dialog. |
| **Close Window** (macOS) | ⌘W | Closes the window. |
| **Quit** (Windows/Linux) | Ctrl+Q | Quits the app. |

### Edit Menu

Standard text-editing commands: **Undo**, **Redo**, **Cut**, **Copy**, **Paste**, and **Select All**. They work in the text fields of dialogs and in the path bar.

### View Menu

| Item | Description |
|------|-------------|
| **Reload** | Reloads the window. |
| **Toggle Developer Tools** | Opens the browser developer tools (for troubleshooting). |
| **Actual Size**, **Zoom In**, **Zoom Out** | Resets or changes the zoom level of the window. |
| **Toggle Full Screen** | Enters or leaves full-screen mode. |

### Help Menu

| Item | Description |
|------|-------------|
| **TransferJaguar Website** | Opens the product page at glowingcat.com in your browser. |
| **Report an Issue** | Opens the GitHub issue tracker in your browser. |
| **About TransferJaguar** (Windows/Linux only) | Shows the About window. |

![About window](assets/about_window.png)

---

## Connecting to Servers

Every server is saved as a **site**. Sites are created and changed in the **New Site** / **Edit Site** dialog, which opens from the **+** button or from a site's **Edit site** icon. The first field is always **Protocol**, followed by **Name**; the remaining fields depend on the protocol.

![New Site dialog for SFTP](assets/site_editor_sftp.png)

*Screenshot setup: open **+** and choose SFTP (SSH). Fill in Name "Demo SFTP", Host `sftp.example.com`, Port `22`, Username `demo`, Authentication "Password" with a fake password (shown only as dots). Never use a real server or login.*

### SFTP (SSH) Sites

| Field | Description |
|-------|-------------|
| **Protocol** | Choose **SFTP (SSH)**. |
| **Name** | A label shown in the sidebar (for example "Work server"). |
| **Host** and **Port** | The server name and SSH port (22 by default). |
| **Username** | The account name on the server. |
| **Authentication** | **Password**, **Private key**, or **SSH agent**. |
| **Private key path** | (Private key only) Path to your key file, for example `~/.ssh/id_ed25519`. |
| **Password** / **Key passphrase** | The secret for the chosen method. The label changes with the method. When editing an existing site the field shows "•••••• (leave blank to keep current)". |
| **Always ask for password / key passphrase (don't store it)** | Stores nothing. TransferJaguar asks each time you connect. |
| **Start directory (optional)** | The remote folder to open after connecting (placeholder `/home/user`). |
| **Enable compression (helps on slow links)** | Turns on `zlib@openssh.com` compression for this site. |
| **Use rsync for file copies (when available)** | Uses your local `rsync` for transfers. See [Optional rsync Transfers](#optional-rsync-transfers). |
| **Connect through a jump host (bastion)** | Reveals the jump host fields. See [Jump Host / Bastion](#jump-host--bastion). |

**Authentication methods:**

- **Password** (also used for keyboard-interactive logins). If you leave the password blank or turn on **Always ask**, TransferJaguar shows a **Password required** prompt when you connect. A password typed there is used for that one attempt and is never saved.
- **Private key** uses the key file you name. A passphrase is optional; store it in the keychain or choose **Always ask**.
- **SSH agent** uses keys already loaded in your running ssh-agent. No secret is stored.

### Secrets and the "Always ask" Option

Passwords, key passphrases, and tokens you choose to store go into the operating-system keychain (macOS Keychain, Windows Credential Manager, or libsecret on Linux). They are never written to TransferJaguar's own files. To remove a stored secret, open the site in **Edit Site** and clear it with the option provided for stored secrets, or delete the site.

### Test Connection

The **Test Connection** button at the bottom of the site dialog tries to connect using the values currently in the form, even if you have not saved them. It reports success or the error. Nothing is stored by the test. It works for every protocol, including the OAuth cloud drives. For an SFTP server whose host key you have not trusted yet, the test counts as a pass (the server answered); you are asked to trust the key on the real connection.

### Connecting and the Host-Key Prompt

Double-click a site, or click its **Connect** icon. The first time you connect to an SFTP server, TransferJaguar shows **Verify host key** with the host, port, key type, and SHA-256 fingerprint. Compare the fingerprint with one you obtained from the server's administrator through a trusted channel, then click **Trust & Connect**. This is *trust on first use* (TOFU): the key is saved and checked on every later connection.

If a previously trusted key **changes**, the dialog title becomes **⚠ Host key changed** with a red warning. This can mean someone is intercepting the connection, or that the server was legitimately reinstalled. Only click **Trust & Connect** if you expected the change. **Cancel** abandons the connection.

![Verify host key dialog](assets/host_key_dialog.png)

*Screenshot setup: connect to a test SFTP server whose key is not yet in `transferjaguar-known-hosts.json` (delete that test entry first).*

### Jump Host / Bastion

Tick **Connect through a jump host (bastion)** to reach a server through a bastion host using SSH channel forwarding. The jump host has its own **Jump host**, **Port**, **Jump username**, **Jump authentication** (password, private key, or SSH agent), **Jump private key path**, and **Jump password / Jump key passphrase** fields. Its host key is verified independently and the same trust prompt appears for it. If the jump host needs a password and none is stored, the prompt is titled **Jump host password**. When the connection drops, TransferJaguar re-dials the bastion as part of the automatic reconnect.

### Optional rsync Transfers

On an SFTP site, tick **Use rsync for file copies (when available)** to move file bytes with your local `rsync` program over SSH. rsync sends only the changed parts of a file, which is a large saving on slow links and when re-syncing a folder. Browsing, rename, new folder, and delete still use the SFTP connection.

- **rsync executable path:** a path field with a **Browse…** button. The placeholder shows the platform default. On Windows you must point it at an rsync build such as cwRsync.
- **Key or SSH-agent authentication only.** rsync uses the system `ssh` and cannot be given a password. With password authentication the site falls back to the built-in transfer, and the dialog shows a warning.
- **No jump host.** rsync is not used when a jump host is configured.
- **No pause.** rsync copies cannot be paused (cancel works). Interrupted copies resume with `--partial --append-verify`.
- rsync's `ssh` uses its own `known_hosts` file and accepts new keys automatically; this is separate from TransferJaguar's trusted-hosts store.
- If rsync is missing or fails, TransferJaguar falls back to the built-in transfer and shows a toast notice. The queue's method label shows **rsync** or **SFTP**.

![Site editor with rsync and jump host options](assets/site_editor_rsync_jump.png)

*Screenshot setup: SFTP site with Authentication "SSH agent" (or Private key), **Use rsync** ticked (rsync path field visible), and **Connect through a jump host** ticked with fake values such as `bastion.example.com`, username `demo`.*

### Automatic Reconnect

If an SSH session drops, TransferJaguar reconnects automatically with exponential backoff. The header shows **reconnecting…** and a toast reads "Connection lost — reconnecting…". When it succeeds the toast says "Reconnected." If it cannot reconnect, the toast reports the disconnect and the remote pane returns to the "Connect to a site" state.

### Editing, Deleting, and Disconnecting

- **Edit:** click the site's **Edit site** icon. Changes apply on the next connection.
- **Delete:** click **Delete site**. The confirmation reads "Delete site “name”?" and explains that the saved connection and its stored credentials are removed; files on the server are not affected. If you delete the connected site, it is disconnected first.
- **Disconnect:** click **Disconnect** in the header.

---

## Protocols

All browsing, transfers, the queue, drag-and-drop, and conflict handling work the same way for every protocol. Only the connection setup and a few capabilities differ.

### WebDAV (HTTP/HTTPS)

Use WebDAV for self-hosted cloud servers (**Nextcloud**, **ownCloud**), **SharePoint**, **Box**, and many NAS boxes.

| Field | Description |
|-------|-------------|
| **WebDAV URL** | The full collection URL, for example `https://cloud.example.com/remote.php/dav/files/alice/`. |
| **Authentication** | **Username & password (Basic)**, **Bearer token**, or **None (public)**. |
| **Username** | (Basic only) The account name. |
| **Password** / **Token** | The secret. It goes in the keychain unless you choose "Always ask". |
| **Start directory (optional)** | A path inside the collection. The default is `/`. |

WebDAV runs over one TLS connection (port 443), so it is friendly to proxies and firewalls. Security relies on the server's TLS certificate. SSH-only options (private keys, ssh-agent, compression, jump host) are hidden for WebDAV sites.

### FTP / FTPS

Use FTP for legacy servers and shared hosting that only speak FTP.

| Field | Description |
|-------|-------------|
| **Host** and **Port** | The server and port (placeholder `21`, or `990` for implicit FTPS). |
| **Security** | **Explicit FTPS (AUTH TLS, port 21)**, **Implicit FTPS (TLS, port 990)**, or **Plain FTP (no encryption)**. |
| **Username** | The login (placeholder `anonymous`). |
| **Password** | The secret, with an "Always ask" option. |
| **Start directory (optional)** | The folder to open first. |

Choosing **Plain FTP** shows a red warning: your username, password, and files cross the network unencrypted. Use explicit or implicit FTPS whenever the server allows it.

FTP allows only one operation per control connection, so a session opens a small pool of connections to keep transfers concurrent. FTP has no mid-transfer pause, so the **Pause** button is hidden for FTP transfers. Cancel works. Interrupted transfers resume from the partial offset when the server supports `REST` / `APPE`; otherwise they restart. There is no SSH host-key prompt (FTPS relies on the server's TLS certificate) and no checksum verification.

### Dropbox, OneDrive, and Google Drive (OAuth)

For the three cloud services, no password is stored. In the site dialog choose the protocol, give the site a **Name**, and click **Connect to Dropbox**, **Connect to OneDrive**, or **Connect to Google Drive**. The site is saved for you first, then a browser window opens the service's consent screen. When you approve, the access and refresh tokens are stored in the OS keychain and refreshed automatically. The dialog then shows **Connected: *account***, and the button changes to **Reconnect**. The **Start folder (optional)** field limits the initial view (the default is the account root, drive root, or My Drive root).

![Site editor for a cloud drive](assets/site_editor_cloud.png)

*Screenshot setup: choose Google Drive (or Dropbox) in a test build and show the "Not connected" state with the **Connect** button. Do not sign in to a real account for the screenshot.*

- **Dropbox:** large uploads use upload sessions automatically. Downloads resume with HTTP `Range`.
- **OneDrive:** works with personal and work/school accounts through Microsoft Graph. Large uploads use upload sessions. Downloads resume with HTTP `Range`.
- **Google Drive:** uploads use Drive's resumable upload. Google-format files (Docs, Sheets, Slides, and others) have no raw bytes, so they appear in listings and are **downloaded by exporting**: Docs → `.docx`, Sheets → `.xlsx`, Slides → `.pptx`, and every other Google format → `.pdf`. The matching extension is added to the downloaded name.
- If a cloud provider is not configured in your build of the app, choosing it reports that the provider is not configured.

### Capability Differences

| Capability | SFTP | WebDAV | FTP / FTPS | Dropbox | OneDrive | Google Drive |
|------------|------|--------|------------|---------|----------|--------------|
| Browse / rename / new folder / delete | Yes | Yes | Yes | Yes | Yes | Yes |
| Resume downloads | Yes | Yes (HTTP Range) | Yes (REST, best effort) | Yes (HTTP Range) | Yes (HTTP Range) | Yes (regular files; Google-format exports download whole) |
| Resume uploads | Yes | No (restarts) | Yes (APPE, best effort) | No (restarts) | No (restarts) | No (restarts) |
| Pause mid-transfer | Yes | Yes | No (control hidden) | Downloads only | Downloads only | Downloads only |
| SHA-256 checksum verify | Yes (`sha256sum` on server) | No | No | No | No | No |
| Change permissions | Yes | No | Yes (`SITE CHMOD`, server dependent) | No | No | No |
| SSH host-key prompt | Yes | No (TLS) | No (TLS for FTPS) | No (OAuth/TLS) | No (OAuth/TLS) | No (OAuth/TLS) |
| Jump host / compression | Yes | No | No | No | No | No |

---

## Browsing Files

Each pane has the same controls. They work identically on the local and remote side.

![One pane with toolbar, path bar, tree, and file list](assets/pane_anatomy.png)

*Screenshot setup: connected to the test server, directory tree turned on, a few files selected, the **Perms** column visible.*

### Pane Toolbar

| Button | Tooltip | Action |
|--------|---------|--------|
| Tree | **Toggle directory tree** | Shows or hides a directories-only tree above the file list. |
| Funnel | **Filter files** | Filters the list by name (see [File Filter](#file-filter)). Highlighted while a filter is on. |
| Up arrow | **Parent folder** | Goes up one level in this pane. |
| Double up arrow | **Parent folder in both panes** | Goes up one level in the local and remote panes together. |
| Reload | **Refresh** | Reads the current folder again. |
| New folder | **New folder** | Creates a folder in the current directory. |
| Pencil | **Rename** | Renames the selected item. Disabled unless exactly one item is selected. |
| Padlock | **Permissions** | Opens the permissions editor. See [Changing Permissions (chmod)](#changing-permissions-chmod). |
| Trash | **Delete** | Deletes the selected items. Disabled when nothing is selected. |
| Cloud/arrow | **Upload selected item(s) to remote** (local pane) or **Download selected item(s) to local** (remote pane) | Starts a transfer. Appears once you are connected. A badge shows the number of selected items when more than one is selected. |

### Path Bar

The path of the current folder is shown above the file list. **Click it to edit**: type or paste a new path, press **Enter** to go there, or **Esc** to cancel. The bar shows "(loading…)" while a folder is being read.

### Directory Tree

Click the **Toggle directory tree** button to show a collapsible, directories-only tree above the file list. Folders load as you expand them (small triangles). Click a folder to make it the current directory. Drag the divider under the tree to resize the tree against the file list. The tree honors the **Show hidden files** setting.

### The File List

The list has four columns: **Name**, **Size**, **Modified**, and **Perms**.

- Click **Name**, **Size**, or **Modified** to sort by that column. Click it again to reverse the order; a ▲ or ▼ mark shows the direction.
- Drag the edge of the **Name** header to resize the Name column.
- **Perms** shows each item's mode in octal (for example `644`; four digits only when setuid, setgid, or sticky is set). It is blank when the server does not report a mode.
- Double-click a folder, or select it and press **Enter**, to open it.
- Where folders appear is set by **Directories in file list** in Settings: at the top, inline with the files, or at the bottom.
- An empty folder shows "Empty directory."

### Selecting Items

| Action | Result |
|--------|--------|
| Click | Selects one item. |
| **Cmd-click** (macOS) / **Ctrl-click** (Windows, Linux) | Adds or removes an item from the selection. |
| **Shift-click** | Selects the range from the last clicked item to this one. |
| Type letters | **Type-to-select**: jumps to the first item whose name begins with what you type. Typing the same letter repeatedly cycles through items that start with it. The typing buffer clears after about 0.8 seconds, or with **Esc**. **Backspace** removes the last typed character. |
| **Tab** | Moves keyboard focus to the other pane's file list. |

### File Filter

Click the funnel button to open **Filter files**. Type one or more wildcard patterns, such as `*.txt, *.src`, and click **Save**. `*` matches any run of characters and `?` matches one character. Separate patterns with commas, semicolons, or spaces. Matching ignores case and applies to both files and folders. Click the funnel again to turn the filter off. A filter belongs to one pane, lasts only for the current session, and is never saved.

![Filter files dialog](assets/filter_dialog.png)

### Hidden Files

Names that start with a dot are hidden by default. Turn on **Show hidden files** in Settings to show them in both the file lists and the tree.

---

## File Operations

These operations work on both the local and remote panes.

- **New folder:** click **New folder**, type a **Folder name**, and click **Create**.
- **Rename:** select one item, click **Rename**, edit the **New name**, and click **Rename**.
- **Delete:** select one or more items and click **Delete**. A confirmation says that the item (or the folder and everything inside it) will be permanently deleted and that this cannot be undone. Folders are deleted recursively. There is no trash or undo, on either side.
- **Permissions:** see the next section.

![Delete confirmation dialog](assets/delete_confirm.png)

---

## Changing Permissions (chmod)

The padlock button, between **Rename** and **Delete**, opens a permissions editor for the selected files and folders. The window title reads **Permissions: *name*** (or **Permissions: N items**).

![Permissions dialog](assets/permissions_dialog.png)

*Screenshot setup: select two or three sample files on the remote test server so one box shows the "mixed" dash, with **Special bits** ticked.*

- A grid of **Owner / Group / Other** by **Read / Write / Execute** checkboxes.
- A **Mode** field in octal (for example `640`) and a symbolic preview (`rw-r-----`). The grid, the field, and the preview stay in sync.
- **Special bits:** tick this to show **setuid**, **setgid**, and **sticky**.
- **Multiple items:** when the selected items differ on a bit, its box shows a dash (mixed) and is left unchanged unless you click it, and the octal field shows "mixed". You only change the bits you decide to change.
- **Apply to contents of selected folders (recursive):** appears when a folder is selected. Choose **Files and folders**, **Files only**, or **Folders only**. A progress display appears and you can cancel the operation.
- **Apply** is disabled while the octal field is not valid.
- Symbolic links are skipped, because chmod would change their targets.

**Availability.** The permissions button works for the local pane on macOS and Linux, for SFTP sites, and for FTP/FTPS sites (through `SITE CHMOD`; FTP carries only the nine rwx bits and some servers refuse it, which is reported per item). The button is disabled, with an explanatory tooltip, for the local pane on Windows, for remote Windows servers (detected from a drive-letter path), and for WebDAV, Dropbox, OneDrive, and Google Drive.

---

## Transferring Files

You need an active connection to transfer. Without one, the app shows the toast "Connect to a site before transferring."

### How to Start a Transfer

- **Drag and drop:** drag the selected items from one pane and drop them on the other pane. A highlight shows the drop target. Only drags from the opposite pane are accepted. If you drag an item that is not selected, it is selected and dragged alone.
- **Upload / Download buttons:** select items and click the arrow-and-cloud button in the pane toolbar. Upload is in the local pane, Download is in the remote pane.

The items go to the **current folder of the opposite pane**. Folders are transferred recursively, and many files run through a bounded pool (4 at a time by default).

### Pausing, Resuming, and Canceling

Use the buttons on each queue row. **Pause** and **Resume** give reliable pause behavior for SFTP (manual flow control). The Pause button is hidden for transfers that cannot be paused (FTP, rsync copies, and cloud uploads). **Cancel** asks for confirmation ("Cancel this transfer?") because a canceled transfer leaves any partially transferred file in place.

### Resuming Interrupted Transfers

If a transfer is interrupted, TransferJaguar continues from the partial file's byte offset instead of restarting, where the protocol allows it. See the [Capability Differences](#capability-differences) table.

### Verifying with SHA-256

Turn on **Verify transfers with a SHA-256 checksum** in Settings to check each SFTP file after it is transferred. This needs the `sha256sum` command on the server and is off by default. It is not available for the other protocols.

### Quitting During a Transfer

If you close the window or quit while transfers are in progress, TransferJaguar warns "Transfers are still in progress." Choose **Keep Transferring** to stay, or **Cancel & Quit** to cancel the transfers and quit, leaving partially transferred files in place.

---

## The Transfer Queue

The **Transfers** panel at the bottom lists each transfer, newest first. The header shows how many are active, and a **Clear finished** button removes completed, canceled, and failed rows. With no transfers it reads "No transfers yet. Drag files between panes, or use Upload/Download."

![Transfer queue with several transfers](assets/transfer_queue.png)

*Screenshot setup: upload a sample folder (for example a folder of PDFs from `/Volumes/Public/Manuals`) and download another, so the queue shows one running, one paused, one done, and one error row.*

Each row shows:

- A direction arrow (**↑** upload, **↓** download), the item name, and its status: **Queued**, **Running**, **Paused**, **Done**, **Canceled**, or **Error**. Hover over the name to see the full source and destination paths.
- **Pause** / **Resume** and **Cancel** buttons where they apply.
- A progress bar, the percentage, bytes transferred of total bytes, the method used (**SFTP**, **rsync**, **WebDAV**, **FTP/FTPS**, **Dropbox**, **OneDrive**, or **Google Drive**), the file count for folder transfers (for example "3/12 files"), the throughput, and the estimated time remaining.
- For failed transfers, the error text in red.

When an upload finishes the remote pane refreshes automatically, and when a download finishes the local pane refreshes.

---

## Conflict Handling

When an item you transfer already exists at the destination, the **conflict policy** in Settings decides what happens.

| Policy | Behavior |
|--------|----------|
| **Ask each time (Replace / Keep both / Cancel)** (default) | Shows the conflict dialog before the transfer. |
| **Keep both (rename the new one)** | Adds " (1)", " (2)", and so on to the new item's name. |
| **Overwrite** | Replaces the existing item. |
| **Skip** | Leaves the existing item alone. |

The conflict dialog is titled "“name” already exists" or "N items already exist" and lists up to 12 names. Your choice applies to the whole batch:

- **Replace:** overwrite the existing items.
- **Keep both:** rename the new items automatically.
- **Skip:** transfer only the items that do not already exist and leave the duplicates untouched.
- **Cancel:** abort the entire batch. Clicking outside the dialog also cancels.

![Conflict dialog](assets/conflict_dialog.png)

*Screenshot setup: upload two files whose names already exist in the remote folder, with the policy set to "Ask each time".*

---

## Settings

Open **Settings** with the gear button in the header, with **⌘,** (macOS) or **Ctrl+,** (Windows, Linux), or from the menu. Changes take effect immediately. Click **Done** to close the dialog.

![Settings dialog](assets/settings_dialog.png)

| Setting | Options | Description |
|---------|---------|-------------|
| **Appearance** | **Light**, **Dark** | The color theme, applied to the window and its dialogs. |
| **Show hidden files (names starting with “.”)** | On / Off | Shows dotfiles in both panes and trees. Off by default. |
| **Directories in file list** | **At the top**, **Inline (sorted with files)**, **At the bottom** | Where folders sort. |
| **When a transfer destination already exists** | **Ask each time**, **Keep both**, **Overwrite**, **Skip** | The conflict policy (see [Conflict Handling](#conflict-handling)). |
| **Verify transfers with a SHA-256 checksum (requires sha256sum on the server)** | On / Off | Checks each SFTP file after transfer. Off by default. |

The settings file also contains a `maxConcurrentTransfers` value (default 4) that sets how many files of a transfer run at once. It has no control in the Settings dialog; it is read when the app starts.

---

## Keyboard and Mouse Shortcuts

| Shortcut | Action |
|----------|--------|
| ⌘, / Ctrl+, | Open Settings |
| ⌘Q / Ctrl+Q | Quit (confirms if transfers are running) |
| ⌘W | Close the window (macOS) |
| Cmd/Ctrl-click | Add or remove an item in the selection |
| Shift-click | Select a range |
| Double-click a folder, or **Enter** | Open the folder |
| Double-click a site | Connect to the site |
| Type letters | Jump to the item that starts with those letters |
| **Backspace** (in the list) | Delete the last typed letter |
| **Esc** | Clear the typing buffer; cancel an edit of the path bar |
| **Tab** | Move to the other pane's file list |
| **Enter** / **Esc** in the path bar | Go to the typed path / cancel |
| **Enter** / **Esc** in the **Password required** dialog | Connect / cancel |
| Drag items to the other pane | Start a transfer |

---

## Security and Privacy

- The window runs in a restricted renderer. All file, network, and secret access goes through the main process.
- Passwords, key passphrases (including those for a jump host), and OAuth tokens are stored only in the operating-system keychain, never in TransferJaguar's JSON files. A site can store no secret at all with **Always ask**.
- Trusted SSH host keys are stored in a separate file and checked on every SFTP connection. A changed key triggers a loud warning.
- Configuration files are created readable only by you (folder mode 0700, files mode 0600) on macOS and Linux.
- Plain FTP is unencrypted. Prefer SFTP or FTPS.

---

## File Locations

| File | Location | Purpose |
|------|----------|---------|
| Site profiles | `~/.config/glowingcat/transferjaguar-sites.json` | Saved sites (names, hosts, options). Contains no secrets. |
| Trusted host keys | `~/.config/glowingcat/transferjaguar-known-hosts.json` | Host keys you trusted on first use. |
| Settings | `~/.config/glowingcat/transferjaguar-settings.json` | Theme, window size, file-list options, conflict policy, license key and email. |
| Secrets | The OS keychain | Passwords, passphrases, and OAuth tokens. |

On Windows, `~` is your user folder (`C:\Users\<you>`). Older versions stored these files as `~/.transferjaguar-*.json`; they are moved into `.config/glowingcat` automatically the first time they are needed.

---

## Platform Support

| Platform | Status |
|----------|--------|
| macOS (Intel x64 and Apple Silicon ARM64) | Full support |
| Windows (x64 and ARM64) | Full support |
| Linux (x64 and ARM64) | Full support |

TransferJaguar is built with Electron, React, and TypeScript.

### Platform-Specific Notes

**macOS:**
- The menu bar is in the system menu bar. About, Settings, and License Key are in the **TransferJaguar** menu.

**Windows and Linux:**
- Settings and License Key are in the **File** menu; About is in the **Help** menu.
- Permissions cannot be changed in the local pane on Windows, or on remote Windows servers.
- For rsync transfers on Windows, install an rsync build such as cwRsync and set its path in the site dialog.

---

## Troubleshooting

| Problem | What to do |
|---------|-----------|
| "All configured authentication methods failed" | Check the username, the authentication method, and the password or key. If a password is blank, use **Always ask** so TransferJaguar prompts for it. |
| **Host key changed** warning | The server's key differs from the one you trusted. Confirm with the server administrator before trusting it. Never click **Trust & Connect** on a key change you did not expect. |
| Connection drops on a VPN | TransferJaguar reconnects automatically. Turn on compression for the site and consider a smaller number of concurrent files. |
| Password-based site never uses rsync | rsync needs key or SSH-agent authentication and no jump host. Otherwise the built-in transfer is used. |
| The Permissions button is gray | Hover over it to read why. Permissions are not available on Windows, for WebDAV, or for the cloud drives. |
| FTP permission change is refused | Some FTP servers do not allow `SITE CHMOD`. The failure is listed per item. |
| A Dropbox / OneDrive / Google Drive connect says "not configured" | That provider's client ID was not included in this build of the app. |
| The cloud sign-in page does not open | Check your default browser and any firewall rules for local port 53682, which is used for the sign-in redirect. |
| A resumed WebDAV or cloud upload starts over | These protocols cannot append to a partial upload; see [Capability Differences](#capability-differences). |
| Checksum verification fails or is skipped | The server needs `sha256sum`. Only SFTP supports the check. |
| A Google Doc downloads with a new extension | Google-format files are exported as `.docx`, `.xlsx`, `.pptx`, or `.pdf`. |
| Files are hidden | Turn on **Show hidden files** in Settings. |
| License entered but reminder still appears | See the [License Key](#license-key) troubleshooting table. |

### Feature Requests and Bug Reporting

You may report issues and request new features using our [GitHub issue tracker](https://github.com/richlesh/TransferJaguar/issues). **Help → Report an Issue** opens it.

---

## License Key

TransferJaguar is free and open source software (GNU General Public License v3.0). A license key is optional. It supports the continued development of the software, and entering one removes the registration reminders: the splash screen shown when the app starts and the reminder that appears periodically (every 10th transfer request, where selecting several items and transferring them at once counts as one) while the app is unlicensed.

### How to Obtain a License Key

1. Open the purchase page in your web browser. You can reach it from the **License Key** dialog (click the link **Donate at Glowing Cat Software to get a license key.**), from the link in the purchase splash, or from **Help > TransferJaguar Website** .
2. Complete the purchase using **the email address you want the key tied to**. The key is generated from that address, so use one you can still find later.
3. Keep the license key you receive and the email address you used. Together they are your license.

The key is **16 characters** (letters and digits), usually written in four groups of four: `XXXX-XXXX-XXXX-XXXX`.

### Entering Your License Key

1. Open the **License Key** dialog from the menu (see [Where to Find the License Key Dialog](#where-to-find-the-license-key-dialog)).
2. Type or paste the **email address** you used for the purchase into the first field.
3. Type or paste the **16-character license key** into the second field. You can paste it with or without dashes, in upper or lower case. The dialog adds the dashes and capital letters for you.
4. When the email and key match, the **Save** button becomes active. Click **Save**.
5. The dialog closes. The registration reminder is gone from now on, and **About TransferJaguar** shows a thank-you message.

![License Key dialog](assets/LicenseKeyDialog.png)

*Screenshot setup: open the dialog with empty fields, or enter a clearly fake email and key (never a real license key).*

Use **Cancel** to close the dialog without saving.

The email address is not case-sensitive and extra spaces before or after it are ignored. Your license key is checked on your own computer, so no internet connection is needed to enter it.

### Where Your License Is Stored

Your email address and license key are saved in the app's settings file, in a folder named `glowingcat` inside the `.config` folder of your home folder:

| System | Location |
|--------|----------|
| macOS and Linux | `~/.config/glowingcat/transferjaguar-settings.json` |
| Windows | `.config\glowingcat\transferjaguar-settings.json` in your user folder (`C:\Users\<you>`) |

For TransferJaguar the file is `transferjaguar-settings.json`. The key is remembered between sessions. To move a license to another computer, enter the same email and key there. To remove a license from this computer, delete the license entries from the settings file while the app is closed (or delete the settings file, which also resets your other settings).

### Where to Find the License Key Dialog

The menu location depends on the app:

| System | Menu path |
|--------|-----------|
| macOS | **TransferJaguar > License Key...** (the application menu) |
| Windows and Linux | **File > License Key...** |

On macOS the application menu is the one named TransferJaguar, directly to the right of the Apple menu. The About window is in the same menu on macOS and in **Help** on Windows and Linux.

### Troubleshooting

| Problem | What to do |
|---------|-----------|
| **Save** stays gray | The email and key do not match. Check that the email is exactly the address used for the purchase (watch for typos and for a different address than the one you expected), and that the key has 16 characters. |
| Pasted key looks different | That is normal: the dialog removes characters that are not letters or digits, makes letters uppercase, and adds a dash after every fourth character. |
| The reminder still appears after saving | Close and reopen the app, then open **About TransferJaguar** to confirm it thanks you for donating. Re-enter the email and key if it does not. |
| The license is gone after reinstalling or on a new computer | Settings live in your home folder, not in the app. Enter the same email and key again. |
| You cannot find your key | Search your mailbox for the purchase receipt. If it is not there, contact Glowing Cat Software at [glowingcatsoftware.com](https://glowingcatsoftware.com) or through the app's GitHub issue tracker. |

### Why Support Open Source?

TransferJaguar is released under the GNU General Public License v3.0, which means it is free to use, study, modify, and share. Open source software like this is often maintained by small teams or individuals who rely on community support to keep improving it.

Purchasing a license key, even though the software is free, directly funds:

- **Ongoing development**: new features, platform support, and other enhancements
- **Bug fixes and maintenance**: keeping the app stable across macOS, Windows, and Linux
- **Long-term sustainability**: ensuring the project remains actively maintained

If TransferJaguar is useful to you, considering a license purchase is a meaningful way to help sustain the open source ecosystem.

---

## License

TransferJaguar is © 2026 Glowing Cat Software, released under the GNU General Public License v3.0.
