import "./panelcontainer.css";
import React, {useEffect, useState} from 'react';
import water_layers from "./water_layers.json"
import WaterVis from "./WaterVis";
export const siteColors = {
    "Muskrat Cove Outfall": "#EE2B2B", 
    "McLean & Wakefield Aves": "#EEB42B",  
    "Shoelace Park": "#bdd102", 
    "Burk Ave Bridge": "#9DEE2B",
    "Mitsubishi Riverwalk": "#1cb030",
    "River Park at 182nd St": "#2BEECB",
    "Starlight Park": "#2BCBEE",
    "Concrete Plant Park": "#2B87EE",
    "Garrison Park": "#86cfbf", 
    "Hunts Point Riverside Park": "#2d7891",
    "Hunts Point": "#2d3791",
    "Soundview Park": "#a9b1e8",
    "Soundview Park - HP009 Outfall": "#803bf7",
    "Soundview Park South": "#bc9bd4",
    "Soundview Park - Mouth of River": "#E22BEE",
    "Estuary": "#a83485",
    "East River": "#a3023b"
}
export default function WaterExplorer({map, appliedLayers}) {
    const [hide, setHide] = useState(true)

    function toggleLayers(){
        let next = !hide
        appliedLayers.forEach((layer)=>{
            map.setLayoutProperty(layer.id, 'visibility', next ? "none" : "visible") //Checked = Hide layers
        })  
        setHide(next)
    }

    useEffect(()=>{
        appliedLayers.filter((l) => l.id != "boundary").forEach((layer)=>{
            map.setLayoutProperty(layer.id, 'visibility', "none") //Checked = Hide layers
        })  
        map.setLayoutProperty("water-survey-sites", 'visibility', 'visible')

        return (()=>{
            map.setLayoutProperty("water-survey-sites", 'visibility', 'none')
            if (hide){
                appliedLayers.filter((l) => l.id != "boundary").forEach((layer)=>{
                    map.setLayoutProperty(layer.id, 'visibility', "visible")
                })
            }
        })
    },[])

    return(
        <div className="water-explorer">
            <div className="explorer-body">
                <div className="explorer-tool">
                    <div className="toggle-layers">
                        <input type="checkbox" checked={hide} onChange={toggleLayers}/>
                        <div className="checkbox-label">Hide map layers</div>
                    </div>
                    {water_layers.map((layer, index) =>(
                        <WaterVis key={index} map={map} layer={layer} />
                    ))}                   
                    
                </div>
                 
            </div>
        </div>    
    )
}