import "./panelcontainer.css";
import { renderLayer } from "./Map";
import React, { useState } from 'react';

function highlightLayer(e, map, layer, value="all"){
  if (value == "all"){
    map.setPaintProperty(layer.id, layer.type+"-color", "#e6e600")
  }else{
    const currentColor = map.getPaintProperty(layer.id, 'fill-color');
    map.setPaintProperty(layer.id, layer.type+"-color",[
      'case',
      ['==', ['get', layer.classField], value], 
      "#e6e600",
      currentColor
    ]
    )
  }
}

function removeHighlight(e, map, layer, value="all"){
  if (layer.symbology == "gradient"){return}
  if (value == "all"){
    map.setPaintProperty(layer.id, layer.type+"-color", layer.color)
  }else{
    const currentColor = map.getPaintProperty(layer.id, 'fill-color');
    map.setPaintProperty(layer.id, layer.type+"-color",[
      'case',
      ['==', ['get', layer.classField], value], 
      layer.classifications[value].color,
      currentColor]
    )
  }
}

export function renderLayerColor(map, layer){
  switch (layer.symbology){
    case "multi":
      return (
        Object.entries(layer.classifications).map(([key, value]) => (
          <div className="layer-class" key={key}  onMouseEnter={(e)=>highlightLayer(e, map, layer, key)} onMouseLeave={(e)=>removeHighlight(e, map, layer, key)}>
            <div className={layer.type+"-color"} style={{backgroundColor: value.color}}></div>
            <div>{key}</div>
          </div>
          ))
      )
    case "gradient":
      return (
        <div className="layer-gradient" key={layer.id+"-color"}>
          <div className="gradient-color"  style={{background:`linear-gradient(to bottom, ${layer.colorRange[1]}, ${layer.colorRange[0]})`}}></div>
          <div>{layer.symbolName}</div>
        </div>
      )
    default:
      return (
        <div className="layer-single" key={layer.id+"-color"} onMouseEnter={(e)=>highlightLayer(e, map, layer)} onMouseLeave={(e)=>removeHighlight(e, map, layer)}>
          <div className={layer.type+"-color"} style={{background: layer.color}}></div>
          <div>{layer.symbolName}</div>
        </div>
      )

  }
}

export default function ToggleLayer({ map, layer, appliedLayers, setAppliedLayers}) {
  const [layerVis, setLayerVis] = useState(appliedLayers.includes(layer))
  const toggleLayer = () => {
        if (!map) return;
        if (!map.getLayer(layer.id)) {
          renderLayer(layer, map)
        }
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
    
    return (
        <div className="data-layer">
            <div className="layer-heading">
              <div className="custom-checkbox">
                    <label className="control control--checkbox">
                        <input type="checkbox" checked={layerVis} onChange={toggleLayer}/>                        
                        <div className="control__indicator"></div>
                    </label>
                </div>
                <div className="layer-name">{layer.metadata.layerName}</div>
            </div>
            <div className={layerVis ? "layer-open" : "layer-body"}>
                {layer.metadata.description && 
                  <div className="layer-description">{layer.metadata.description}</div>
                }
                <div className="data-vis">
                    {layerVis && renderLayerColor(map, layer)}
                </div>
            </div>
            
        </div>
      );
}