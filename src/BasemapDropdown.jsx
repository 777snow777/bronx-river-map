import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Map.css';

export default function BasemapDropdown({map, items, onSelect}) {
  const [isOpen, setIsOpen] = useState(false);
  const [container, setContainer] = useState(null);
  const [selectedMap, setSelectedMap] = useState(items[0].label)
  const dropdownRef = useRef(null);
  useEffect(() => {
    if (!map) return;
    const controlContainer = document.createElement('div');
    controlContainer.className = 'maplibregl-ctrl maplibregl-ctrl-group custom-dropdown-ctrl';

    const control = {
      onAdd: () => controlContainer,
      onRemove: () => {controlContainer.remove();},
    };

    map.addControl(control, 'top-left');
    setContainer(controlContainer);

    return () => {
      map.removeControl(control);
      setContainer(null);
    };
  }, [map]);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  if (!container) return null;

  function selectMap(item){
    onSelect(item.value);
    setIsOpen(false);
    setSelectedMap(item.label)
  }

  return createPortal(
    <div className="basemaps-dropdown" ref={dropdownRef}>
        <button type="button" className="basemap-dropdown-btn" aria-expanded={isOpen} 
        onClick={(e) => {
            e.stopPropagation();
            setIsOpen((prev) => !prev);
        }}
        >Basemaps Style ▾</button>
        {isOpen && (
        <ul className="basemaps-list">
            {items.map((item) => (
                <li key={item.label}>
                    <button type="button" className={(selectedMap === item.label) ? "selected-basemap-btn" : "basemap-btn"} onClick={() => {selectMap(item)}}>{item.label}</button>
                </li>
            ))}
        </ul>
      )}
    </div>,
    container
  );
}
