import React, {useState } from 'react';
import PlantProfiles from './PlantProfiles';
import PlantProfile from './PlantProfile';
import "./panelcontainer.css";
import Glossary from './Glossary';
import SiteProfiles from './SiteProfiles';
import SiteProfile from './SiteProfile';
import About from './About';
export default function RightPanel({rightPanelState, setRightPanelState, map, plantProfiles, selectedPlant, setSelectedPlant, popupRef}) {
    const [prevState, setPrevState] = useState("plant-profiles")
    const [siteProfileData, setSiteProfileData] = useState(null)
    function selectPanelView(state){
        switch (state) {
            case "plant-profiles":
                return (<PlantProfiles map={map} plantProfiles={plantProfiles} setSelectedPlant={setSelectedPlant} setPrevState={setPrevState}/>)
            case "plant-profile":
                return (<PlantProfile map={map} setRightPanelState={setRightPanelState} plantProfiles={plantProfiles} selectedPlant={selectedPlant} prevState={prevState}/>)
            case "glossary":
                return (<Glossary />)
            case "site-profiles":
                return (<SiteProfiles map={map} setRightPanelState={setRightPanelState} setSiteProfileData={setSiteProfileData} rightPanelState={rightPanelState}/>)
            case "site-profile":
                return (<SiteProfile siteProfileData={siteProfileData} setRightPanelState={setRightPanelState} map={map} popupRef={popupRef}/>)
            case "about":
                return (<About />)
            default:
                return 
        }
    }
    
    return (
        <div className="right-panel">   
            <div className="top-header"> 
                <div className={((rightPanelState=="plant-profiles") || (rightPanelState=="plant-profile")) ? "selected-tab" : "idle-tab"} onClick={(e)=>setRightPanelState("plant-profiles")}>Plant Profiles</div>
                <div className={((rightPanelState=="site-profiles") || (rightPanelState=="site-profile"))  ? "selected-tab" : "idle-tab"} onClick={(e)=>setRightPanelState("site-profiles")}>Site Profiles</div>
                <div className={(rightPanelState=="glossary") ? "selected-tab" : "idle-tab"}  onClick={(e)=>setRightPanelState("glossary")}>Glossary</div>
                <div className={(rightPanelState=="about") ? "selected-tab" : "idle-tab"}  onClick={(e)=>setRightPanelState("about")}>About</div>
            </div> 
            <div className="right-body">
                {selectPanelView(rightPanelState)}
            </div> 
        </div>
) 
}
