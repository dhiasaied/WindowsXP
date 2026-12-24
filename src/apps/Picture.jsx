import { useEffect } from 'react';
import { useDesktop } from '../store/desktop.js';

export default function Picture({ fileId, setProps, setTitle, close }) {
  const files = useDesktop((s) => s.files);
  const list = files.filter((f) => f.type === 'image' && !f.bin);
  const i = list.findIndex((f) => f.id === fileId);
  const file = list[i];
  useEffect(() => { setTitle(file ? `${file.name} - Picture Viewer` : 'Picture Viewer'); }, [file?.name]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (d) => setProps({ fileId: list[(i + d + list.length) % list.length].id });
  return (
    <div className="viewer">
      <div>{file ? <img src={file.data} alt={file.name} /> : <p>This picture has been deleted.</p>}</div>
      <footer>
        <button type="button" className="btn" disabled={list.length < 2 || !file} onClick={() => go(-1)}>Previous</button>
        <button type="button" className="btn" disabled={list.length < 2 || !file} onClick={() => go(1)}>Next</button>
        <button type="button" className="btn" disabled={!file} onClick={() => { useDesktop.getState().open('paint', { fileId }); close(); }}>Edit in Paint</button>
      </footer>
    </div>
  );
}
