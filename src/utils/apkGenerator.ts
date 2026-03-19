import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const generateDummyApk = async (appName: string) => {
  const zip = new JSZip();
  const slug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  // Add dummy files to simulate an APK structure (which is essentially a ZIP archive)
  zip.file("AndroidManifest.xml", "<!-- Placeholder Manifest -->");
  zip.file("classes.dex", "placeholder bytecode");
  zip.file("resources.arsc", "placeholder resources");
  zip.folder("META-INF")?.file("MANIFEST.MF", "Manifest-Version: 1.0\nCreated-By: Nexus App Maker\n");

  // Generate and download as .apk
  const content = await zip.generateAsync({ type: "blob" });
  saveAs(content, `${slug}-release.apk`);
};
