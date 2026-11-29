import "./panelcontainer.css";
import React, {useState} from 'react';
import water_layers from "./water_layers.json"
import WaterVis from "./WaterVis";
export const siteColors = {
    "Muskrat Cove Outfall": "#EE2B2B", 
    "McLean & Wakefield Aves": "#EE702B",  
    "Shoelace Park": "#EEB42B", 
    "Burk Ave Bridge": "#E2EE2B",
    "Mitsubishi Riverwalk": "#9DEE2B",
    "River Park at 182nd St": "#59EE2B",
    "Starlight Park": "#2BEE42",
    "Concrete Plant Park": "#2BEE87",
    "Garrison Park": "#2BEECB", 
    "Hunts Point Riverside Park": "#2BCBEE",
    "Hunts Point": "#2B87EE",
    "Soundview Park": "#a9b1e8",
    "Soundview Park - HP009 Outfall": "#803bf7",
    "Soundview Park South": "#bc9bd4",
    "Soundview Park - Mouth of River": "#E22BEE",
    "Estuary": "#a83485",
    "East River": "#a3023b"
}
export default function WaterExplorer({map}) {
    const [expandAbout, setExpandAbout] = useState(false)

    function toggleAbout(){
        let next = !expandAbout;
        let indicator = document.getElementById("expand-about")
        if (next){
            indicator.innerHTML = "-"
        }else{
            indicator.innerHTML = "+"
        }
        setExpandAbout(next)
    }

    return(
        <div className="water-explorer">
            <div className="explorer-heading">
                <div className="data-description">
                    <div className="explorer-meta" >
                        <div className="explorer-meta-heading" style={{fontWeight: 800}}  onClick={toggleAbout}><span id="expand-about">+</span> About the data</div>
                        <div className="explorer-meta-body" style={{display: (expandAbout == true) ? "block": "none"}}><p>The tools below showcase the results of water surveys conducted by Bronx River Alliance and Save the Sound between 2014 - 2025</p></div>
                    </div>
                </div>
            </div>
            <div className="explorer-body">
                <div className="explorer-tool">
                    {water_layers.map((layer, index) =>(
                        <WaterVis key={index} map={map} layer={layer} />
                    ))}                   
                    
                </div>
                 
            </div>
        </div>    
    )
}