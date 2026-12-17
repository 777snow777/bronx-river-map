import './panelcontainer.css';
export default function About({}){
    return (
        <div className="about-panel">
            <div className="about-desc">The Bronx River Ecology Explorer was created in 2026 by City College Urban Sustainability Master's students<span style={{color: "#d43811", whiteSpace: "nowrap"}}> Aldo Venditti</span>, <span style={{color: "#d43811", whiteSpace: "nowrap"}}> Edgar Scottborgh</span>, <span style={{color: "#d43811", whiteSpace: "nowrap"}}> Sara McCafferty </span> and <span style={{color: "#d43811", whiteSpace: "nowrap"}}> Snow Schwartz</span></div>
            <div>Maps that inspired us:
                <ul>
                    <li><a href="https://www.welikia.org/">The Welikia Project</a></li>
                    <li><a href="https://data.riverkeeper.org/">Riverkeeper Water Quality Portal</a></li>
                    <li><a href="https://experience.arcgis.com/experience/6a3da7b920f248af961554bdf01d668b/page/Data-Explorer">EJNYC Full Data Explorer</a></li>
                    <li><a href="https://imerss.github.io/imerss-bioinfo/Xetthecum.html">Xetthecum Digital Ecocultural Mapping</a></li>
                </ul>
            </div>
            <div>Contacts us with any questions!<ul>
                <li><a href="mailto:77snows@gmaii.com">77snows@gmaii.com</a></li>
                <li><a href="mailto:avvenditti@gmail.com">avvenditti@gmail.com</a></li>
            </ul></div>
            <div>Our source code is available <a href="https://github.com/777snow777/bronx-river-map">here</a>.</div>
        </div>
    )

}