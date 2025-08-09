// drawChart.js
function drawChart(data, chartType, xColumn, yColumn) {
    const chartContainer = d3.select("#chart");
    chartContainer.html(''); // Clear previous chart

    const width = 800;
    const height = 400;
    const margin = { top: 50, right: 50, bottom: 100, left: 100 };

    const svg = chartContainer.append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    if (chartType === "bar") {
        // Bar Chart Implementation
        const x = d3.scaleBand()
            .domain(data.map(d => d[xColumn])) // Use selected xColumn as category
            .range([0, width])
            .padding(0.1);

        const y = d3.scaleLinear()
            .domain([0, d3.max(data, d => +d[yColumn])]) // Use selected yColumn as value
            .nice()
            .range([height, 0]);

        svg.append("g")
            .selectAll(".bar")
            .data(data)
            .enter().append("rect")
            .attr("class", "bar")
            .attr("x", d => x(d[xColumn]))
            .attr("y", d => y(d[yColumn]))
            .attr("width", x.bandwidth())
            .attr("height", d => height - y(d[yColumn]))
            .attr("fill", "steelblue");

        svg.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(x));

        svg.append("g")
            .call(d3.axisLeft(y));

        // X Axis Label
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", `translate(${width / 2},${height + margin.bottom / 2})`)
            .text(xColumn);

        // Y Axis Label
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", `translate(${-margin.left / 2},${height / 2})rotate(-90)`)
            .text(yColumn);

        // Chart Title
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", `translate(${width / 2},${-margin.top / 2})`)
            .style("font-size", "16px")
            .style("font-weight", "bold")
            .text(`Bar Chart: ${yColumn} vs ${xColumn}`);

    } else if (chartType === "pie") {
        // Pie Chart Implementation
        const radius = Math.min(width, height) / 2;
        const color = d3.scaleOrdinal(d3.schemeCategory10);

        const pie = d3.pie()
            .value(d => d[yColumn]);

        const arc = d3.arc()
            .outerRadius(radius - 10)
            .innerRadius(0);

        const g = svg.append("g")
            .attr("transform", `translate(${width / 2},${height / 2})`);

        const arcs = g.selectAll(".arc")
            .data(pie(data))
            .enter().append("g")
            .attr("class", "arc");

        arcs.append("path")
            .attr("d", arc)
            .attr("fill", d => color(d.data[xColumn]));

        arcs.append("text")
            .attr("transform", d => `translate(${arc.centroid(d)})`)
            .attr("dy", ".35em")
            .text(d => d.data[xColumn]);

        // Chart Title
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", `translate(${width / 2},${-margin.top / 2})`)
            .style("font-size", "16px")
            .style("font-weight", "bold")
            .text(`Pie Chart: Distribution of ${yColumn} by ${xColumn}`);

    } else if (chartType === "line") {
        // Line Chart Implementation
        const x = d3.scaleBand()
            .domain(data.map(d => d[xColumn]))
            .range([0, width])
            .padding(0.1);

        const y = d3.scaleLinear()
            .domain([0, d3.max(data, d => +d[yColumn])])
            .nice()
            .range([height, 0]);

        const line = d3.line()
            .x(d => x(d[xColumn]))
            .y(d => y(d[yColumn]));

        svg.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(x));

        svg.append("g")
            .call(d3.axisLeft(y));

        svg.append("path")
            .datum(data)
            .attr("fill", "none")
            .attr("stroke", "steelblue")
            .attr("stroke-width", 1.5)
            .attr("d", line);

        // X Axis Label
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", `translate(${width / 2},${height + margin.bottom / 2})`)
            .text(xColumn);

        // Y Axis Label
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", `translate(${-margin.left / 2},${height / 2})rotate(-90)`)
            .text(yColumn);

        // Chart Title
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("transform", `translate(${width / 2},${-margin.top / 2})`)
            .style("font-size", "16px")
            .style("font-weight", "bold")
            .text(`Line Chart: ${yColumn} vs ${xColumn}`);
    }
}
