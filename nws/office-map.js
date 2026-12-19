
/* ========================================
   FICTONIA FORECAST OFFICE MAP
======================================== */

// Initialize map

const map = L.map("forecast-map", {
    zoomControl: true,
    attributionControl: false,

    scrollWheelZoom: false,

    minZoom: 5,
    maxZoom: 12
});

setTimeout(function () {
    map.invalidateSize();
}, 200);


// Default map position
// We'll automatically adjust this when GeoJSON loads.

map.setView([40.8, -77.8], 7);


// County styling

const defaultStyle = {
    color: "#b5b5b5",
    weight: 1,
    opacity: 1,

    fillColor: "#ffffff",
    fillOpacity: 1
};


const hoverStyle = {
    color: "#367da9",
    weight: 2,

    fillColor: "#dcecf7",
    fillOpacity: 1
};


const selectedStyle = {
    color: "#175b8c",
    weight: 2,

    fillColor: "#a9d4ed",
    fillOpacity: 1
};


// Keep track of selected county

let selectedCounty = null;


// Get county name from GeoJSON properties

function getCountyName(properties) {

    return (
        properties.NAME ||
        properties.name ||
        properties.COUNTY ||
        properties.county ||
        properties.NAMELSAD ||
        "Unknown County"
    );

}


// County interaction

function onEachCounty(feature, layer) {

    const countyName = getCountyName(feature.properties);

    // Display county name on hover

    layer.bindTooltip(countyName, {
        sticky: true,
        direction: "auto"
    });


    // Hover effect

    layer.on("mouseover", function () {

        if (selectedCounty !== layer) {
            layer.setStyle(hoverStyle);
        }

    });


    layer.on("mouseout", function () {

        if (selectedCounty !== layer) {
            layer.setStyle(defaultStyle);
        }

    });


    // Click to select county

    layer.on("click", function () {

        // Reset previous selection

        if (selectedCounty) {
            selectedCounty.setStyle(defaultStyle);
        }

        selectedCounty = layer;

        layer.setStyle(selectedStyle);

        // Update county information

        document.getElementById("county-name").textContent =
            countyName;

    });

}


// Load county GeoJSON

fetch("../nws/maps/counties.geojson")

    .then(response => {

        if (!response.ok) {
            throw new Error("Could not load county GeoJSON");
        }

        return response.json();

    })

    .then(data => {

        const countyLayer = L.geoJSON(data, {

            style: defaultStyle,

            onEachFeature: onEachCounty

        }).addTo(map);


        // Automatically zoom to county boundaries

        const bounds = countyLayer.getBounds();

        if (bounds.isValid()) {
            map.fitBounds(bounds, {
                padding: [10, 10]
            });
        }

    })

    .catch(error => {

        console.error("Forecast map error:", error);

        document.getElementById("county-name").textContent =
            "County map data unavailable.";

    });
