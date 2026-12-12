import Papa from "papaparse";
import React, { useState, useRef, useEffect } from 'react';
import './panelcontainer.css';
let sitesFn = "site_profiles3.csv"

export default function SiteProfiles({map, setRightPanelState, setSiteProfileData, rightPanelState}){
    const [siteData, setSiteData] = useState(null)
    useEffect(()=>{
        if (!map.getSource("site-profiles-src")){
            map.addSource("site-profiles-src",{
                type: 'geojson',
                data: 'site_prof.geojson'
            });
            map.addLayer({
               'id': "site-profiles",
               'type': 'fill',
               'source': 'site-profiles-src',
               filter: ['literal', false],//hide all layers until selected
                paint: {
                    'fill-color': "#cae805",
                    "fill-opacity": 0.6
                }
            })
            map.moveLayer("site-profiles", "survey-loc")
        }else{
            map.setLayoutProperty("site-profiles", "visibility", "visible")
        }

        Papa.parse(sitesFn, {
            download: true,
            skipEmptyLines: true,
            delimiter: ",",
            header: true,        
            complete: function (results) {
                let sitesRaw = results.data
                setSiteData(sitesRaw)
            },
                error: function (error) {
                console.error("Error parsing CSV:", error);
            }
        })
    },[])

    function showSite(name){
        map.setFilter("site-profiles", ['==', ['get', 'Site'], name])
        map.setFilter("survey-loc", ['==', ['get', 'Site'], name])
    }
    function hideSite(){
        map.setFilter('site-profiles', ['literal', false]);
        map.setFilter('survey-loc', ['literal', false]);
    }

    function openSite(siteData){
        let lngLat = [siteData["Longitude"], siteData["Latitude"]]
        map.flyTo({
            center: lngLat,
            zoom: 15, 
            essential: true 
          });
        setSiteProfileData(siteData)
        setRightPanelState("site-profile")
    }

    return (
        <>
        <div className="data-description">
            <div>Click on a site name to read about its ecology.</div>
        </div>
        {siteData && 
            <ul className="site-list">
                {Object.entries(siteData).map(([index, siteData])=>(
                    <li key={index} className="list-site" onMouseEnter={()=>showSite(siteData["Site Name"])} onMouseLeave={hideSite} onClick={()=>openSite(siteData)}>
                        {siteData["Site Name"]}
                    </li>
                ))}
            </ul>
            }
        </>
       
    )
}