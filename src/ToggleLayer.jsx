import "./panelcontainer.css";
import { renderLayer } from "./Map";
import React, { useState, useEffect } from 'react';
let POPUP_LAYERS = ['nyc-wetlands','nyc-wetlands-verified','nac-wetlands', 'hydric-soils', 'practical-canopy', "1781-wetlands", "parks", "paved-marshland", "soil-potential", "ms4-locations", "cso-locations"] 

function highlightLayer(e, map, layer, value="all"){
  if (value == "all"){
    map.setPaintProperty(layer.id, layer.type+"-color", "#e6e600")
  }else{
    const currentColor = map.getPaintProperty(layer.id, layer.type+'-color');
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
    const currentColor = map.getPaintProperty(layer.id, layer.type+'-color');
    map.setPaintProperty(layer.id, layer.type+"-color",[
      'case',
      ['==', ['get', layer.classField], value], 
      layer.classifications[value].color,
      currentColor]
    )
  }
}

export function renderLayerColor(map, layer, showDesc){
  switch (layer.symbology){
    case "multi":
      return (
        Object.entries(layer.classifications).map(([key, value]) => (
          <div className="layer-class" key={key} onMouseEnter={(e)=>highlightLayer(e, map, layer, key)} onMouseLeave={(e)=>removeHighlight(e, map, layer, key)}>
            <div className={layer.type+"-color"} style={{backgroundColor: value.color}}></div>
            <div className="layer-text">
                <div>{key}</div>
                {value.description && showDesc && 
                  <div className="class-desc">
                    {value.description}
                  </div>
                }
            </div>          
          </div>
          ))
      )
    case "gradient":
      return (
        <div className="layer-gradient" key={layer.id+"-color"}>
          <div className="gradient-color"  style={{background:`linear-gradient(to bottom, ${layer.colorRange[1]}, ${layer.colorRange[0]})`}}></div>
          <div className="gradient-scale"><div>{layer.classRange[1]}%</div><div>{layer.classRange[0]}%</div></div>
          <div className="layer-text">{layer.symbolName}</div>
        </div>
      )
    default:
      return (
        <div className="layer-single" key={layer.id+"-color"} onMouseEnter={(e)=>highlightLayer(e, map, layer)} onMouseLeave={(e)=>removeHighlight(e, map, layer)}>
          <div className={layer.type+"-color"} style={{background: layer.color}}></div>
          <div className="layer-text">{layer.symbolName}</div>
        </div>
      )

  }
}

export default function ToggleLayer({ map, layer, catVis, appliedLayers, setAppliedLayers}) {
  const [layerVis, setLayerVis] = useState(null)
  const [infoOpen, setInfoOpen] = useState(false)
  useEffect(()=>{
    let vis = catVis && appliedLayers.includes(layer)
    setLayerVis(vis)
  }, [appliedLayers])

  const toggleLayer = () => {
        if (!map) return;
        if (!map.getLayer(layer.id)) {
          renderLayer(layer, map)
        }
        const nextState = !layerVis;
        if (catVis){
          //only add the layer to the map if the category is on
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
        }
        setLayerVis(nextState)
    };

    function toggleInfo(){
      let nextState = !infoOpen
      setInfoOpen(nextState)
    }
    
    return (
        <>
        {(layerVis != null) &&
          <div className="data-layer">
            <div className="layer-heading">
              <div className="custom-checkbox">
                    <label className="control control--checkbox">
                        <input type="checkbox" checked={layerVis} onChange={toggleLayer}/>                        
                        <div className="control__indicator"></div>
                    </label>
                </div>
                <div className="layer-name">{layer.metadata.layerName} {POPUP_LAYERS.includes(layer.id) && <span className="asterisk">*</span>} </div>
                <button className="toggle-info" aria-label="More info" onClick={toggleInfo}>
                  ℹ
                </button>
            </div>
            <div className={(layerVis || infoOpen) ? "layer-open" : "layer-body"}>
                {infoOpen && 
                <div className="layer-info">
                  {layer.metadata.description && 
                    <div className="layer-description">{layer.metadata.description}</div>
                  }
                  <div className="layer-source">Data Source:<br/> <a href={layer.metadata.sourceURL}>{layer.metadata.sourceName}</a><br/></div>
                  <div className="layer-source-desc">{layer.metadata.sourceDesc}</div>
                </div>
                }
                <div className="data-vis">
                    {layerVis && renderLayerColor(map, layer, true)}
                </div>
            </div>  
        </div>
        }
        </>
        
      );
}