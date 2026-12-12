// Enregistre ou partage un fichier : feuille de partage Android dans l'APK, téléchargement classique dans un navigateur.
window.saveFile = async (name, data) => {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : new Uint8Array(data);
  const C = window.Capacitor;
  if (C && C.isNativePlatform && C.isNativePlatform()) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    const { Filesystem, Share } = C.Plugins;
    const r = await Filesystem.writeFile({ path: name, data: btoa(bin), directory: 'CACHE' });
    await Share.share({ title: name, url: r.uri, dialogTitle: 'Enregistrer ou envoyer le fichier' });
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes]));
    a.download = name;
    document.body.append(a); a.click(); a.remove();
  }
};
