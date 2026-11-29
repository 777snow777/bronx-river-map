import "./panelcontainer.css";
import React, { useState, useEffect } from 'react';
import { renderLayerColor } from "./ToggleLayer";

//layer for looking at values across specific set of locations over time
export default function ToggleDynamicLayer({ map, layer, appliedLayers, setAppliedLayers}) {
    const [layerVis, setLayerVis] = useState(appliedLayers.includes(layer))
    const [max, setMax] = useState(0)
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [dates, setDates] = useState(null)
    function initDate(map, layer){
        const mapLayer = map.getLayer(layer.id);        
        const features = map.querySourceFeatures(mapLayer.source, {
            sourceLayer: mapLayer.sourceLayer,
          });
        const uniqueDates = [
            ...new Set(
                features
                .map((f) => {
                const d = new Date(f.properties.Date);
                if (isNaN(d.getTime())) return null;
                    const year = d.getFullYear();
                    const month = String(d.getMonth() + 1).padStart(2, '0');
                    const day = String(d.getDate()).padStart(2, '0');
                    return `${year}-${month}-${day}`;
                }).filter(Boolean)
            ),
        ].sort();
        setDates(uniqueDates)
        setMax(uniqueDates.length - 1)   
        map.setFilter(layer.id, ['==', ['get', 'Date'], uniqueDates[0]]);
        map.setPaintProperty(layer.id, "circle-stroke-opacity", 1)
        map.setPaintProperty(layer.id, "circle-opacity", ["match", ["get", layer.classField], 0, 0, 0.5])
    }

    useEffect(()=>{
        map.setLayoutProperty(layer.id, "visibility", "visible")
        initDate(map, layer)

        return (()=>{
            map.setPaintProperty(layer.id, "circle-stroke-opacity", 0)
            map.setPaintProperty(layer.id, "circle-opacity", 0)
        })
    },[])

    const toggleLayer = () => {
        if (!map) return;
        const nextState = !layerVis;
        map.setLayoutProperty(
          layer.id,
          'visibility',
          nextState ? 'visible' : 'none'
        );
        if (nextState){
          setAppliedLayers( 
              [
                  ...appliedLayers, 
                  layer
              ]);
        }else{
            setAppliedLayers(
                appliedLayers.filter(l =>
                  l.id !== layer.id
                )
            )
        }
        setLayerVis(nextState)
    };

    function selectDate(e){
        let index =parseInt(e.target.value, 10)
        setSelectedIndex(index)
        map.setFilter(layer.id, ['==', ['get', 'Date'], dates[index]]);
        
    }

    function displayDate(date){
        let parts = date.split("-")
        return `${parts[1]}-${parts[2]}-${parts[0]}`
    }
    
    return (
        <>
            <div className="data-layer">
                {dates && layerVis &&
                <div className="time-ctrl" style={{border: layerVis ? "0.75px solid rgb(108 149 0)" : "none"}}>
                    <div className="date-input"><span>Date: </span><span className="selected-date">{displayDate(dates[selectedIndex])}</span></div>
                    <input id="time-slider" type="range" min="0" max={max} step="1" value={selectedIndex} onChange={selectDate}/>
                    {renderLayerColor(map, layer)}                   
                </div>
                }
            </div>

        </>
      );
}