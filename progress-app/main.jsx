import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

function ProgressBar({ speed }) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        if (value === 100) return;
        const id = setTimeout(() => setValue(value + 1), speed);
        return () => clearTimeout(id);
    }, [value, speed]);
    return <div style={{ margin: 20, width: 300 }}>
        <div style={{ background: 'lightgray' }}>
            <div style={{ width: value + '%', height: 20, background: 'green' }} />
        </div>
        <p>{value}%</p>
        {value === 100 && <div>Готово! <button onClick={() => setValue(0)}>Заново</button></div>}
    </div>;
}

createRoot(document.getElementById('root')).render(<><ProgressBar speed={50} /><ProgressBar speed={100} /></>);
