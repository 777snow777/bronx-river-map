import "./panelcontainer.css";
import React, {useEffect, useState } from 'react';

export default function SiteProfile({map, siteProfileData, setRightPanelState, popupRef}){
    const [infoOpen, setInfoOpen] = useState(false)
    useEffect(()=>{
        return (()=>{
            map.setFilter('site-profiles', ['literal', false]);
            map.setFilter('survey-loc', ['literal', false]);
        })
    },[])

    function toggleInfo(){
        let nextState = !infoOpen
        setInfoOpen(nextState)
    }

    function closeSite(){
        if (popupRef.current){
            popupRef.current.remove(); 
        }
        setRightPanelState("site-profiles")
    }
    return (
        <>
        {siteProfileData &&
            <div className="site-profile">
                <div className ="profile-top-heading">
                    <button className="back-btn" onClick={closeSite}>&lt;</button>
                    <div className="site-name">{siteProfileData["Site Name"]}</div>
                </div>
                {(siteProfileData.Survey == "Y") &&
                    <div className="survey-point-instr-wrapper">
                    <div className="survey-point-instr">
                        <div className="survey-point-legend">
                            Click one of the <span className="survey-point"></span> on the map to view a small sample of the plant communities present at this location in the park!
                        </div>
                        <button className="toggle-info" aria-label="More info" onClick={toggleInfo}>
                        ℹ
                        </button>
                    </div> 
                    {infoOpen && 
                        <div className="more-info">The City College students who created the Bronx River Ecology Explorer surveyed the vegetation at this site in Fall of 2026 via a Line-point Intercept.</div>
                    }
                    </div>    
                }
                {Object.entries(siteProfileData).map(([key, val])=>(
                    <div key={key}>
                    {(val != "") && (key != "Longitude")&&(key != "Latitude")&&(key != "Site Name") && (key != "Survey")&&
                        <div className="site-category">
                            <div className="site-category-title">{key}</div>
                            <div className="site-category-desc">{val}</div>
                        </div>
                    }
                    </div>   
                ))

                }
            </div>
        }
        </>
    )
}