// State variables to store selected columns
let selectedXColumn = null;
let selectedYColumn = null;

function visualizeData() {
    const tableName = document.getElementById("tableName").value;
    const chartType = document.getElementById("chartType").value;
    const xColumn = document.getElementById("xColumn").value;
    const yColumn = document.getElementById("yColumn").value;
    const startRow = parseInt(document.getElementById("startRow").value);
    const endRow = parseInt(document.getElementById("endRow").value);

    // Fetch the data from the server or database with start and end rows
    fetch(`/get-data/${tableName}?startRow=${startRow}&endRow=${endRow}`)
        .then(response => response.json())
        .then(data => {
            if (data && data.length > 0) {
                // Display the data in a table with correct line numbers
                displayTable(data, startRow);
                // Ensure data is passed correctly to the drawChart function
                drawChart(data, chartType, xColumn, yColumn);
            } else {
                console.error('No data returned for the specified row range');
                document.getElementById('chart').innerHTML = '<p>No data available for the selected range.</p>';
            }
        })
        .catch(error => {
            console.error('Error fetching or visualizing data:', error);
            document.getElementById('chart').innerHTML = '<p>Error visualizing data.</p>';
        });
}

function displayTable(data, startRow) {
    const tableContainer = document.getElementById('data-table');
    tableContainer.innerHTML = '';

    if (data.length === 0) {
        tableContainer.innerHTML = '<p>No data available</p>';
        return;
    }

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');

    // Create table headers
    const headers = Object.keys(data[0]);
    const headerRow = document.createElement('tr');

    // Add index column for row numbers
    const indexHeader = document.createElement('th');
    indexHeader.textContent = 'Line';
    headerRow.appendChild(indexHeader);

    headers.forEach(header => {
        const th = document.createElement('th');
        th.textContent = header;
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);

    // Populate dropdowns for column selection
    populateColumnSelect(headers);

    // Create table rows with original row numbers
    data.forEach((row, index) => {
        const tr = document.createElement('tr');

        const indexCell = document.createElement('td');
        indexCell.textContent = startRow + index; // Line number based on startRow
        tr.appendChild(indexCell);

        headers.forEach(header => {
            const td = document.createElement('td');
            td.textContent = row[header];
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    tableContainer.appendChild(table);
}

function populateColumnSelect(headers) {
    const xSelect = document.getElementById('xColumn');
    const ySelect = document.getElementById('yColumn');

    // Store the current selection before updating options
    const previousXColumn = xSelect.value;
    const previousYColumn = ySelect.value;

    // Clear existing options
    xSelect.innerHTML = '';
    ySelect.innerHTML = '';

    headers.forEach(header => {
        const optionX = document.createElement('option');
        optionX.value = header;
        optionX.textContent = header;
        xSelect.appendChild(optionX);

        const optionY = document.createElement('option');
        optionY.value = header;
        optionY.textContent = header;
        ySelect.appendChild(optionY);
    });

    // Restore previous selections if they exist and are still valid
    if (headers.includes(previousXColumn)) {
        xSelect.value = previousXColumn;
        selectedXColumn = previousXColumn; // Update the stored value
    } else {
        selectedXColumn = xSelect.value; // Store the new selection
    }

    if (headers.includes(previousYColumn)) {
        ySelect.value = previousYColumn;
        selectedYColumn = previousYColumn; // Update the stored value
    } else {
        selectedYColumn = ySelect.value; // Store the new selection
    }
}

// Initial data fetch and table display
document.addEventListener('DOMContentLoaded', () => {
    fetch('/get-data')
        .then(response => response.json())
        .then(data => {
            displayTable(data);
        })
        .catch(error => console.error('Error fetching data:', error));
});

// Fetch the list of tables when the page loads
document.addEventListener('DOMContentLoaded', () => {
    fetch('/get-tables')
        .then(response => response.json())
        .then(tables => {
            populateTableSelect(tables);
        })
        .catch(error => console.error('Error fetching tables:', error));
});

function populateTableSelect(tables) {
    const tableSelect = document.getElementById('tableName');
    tableSelect.innerHTML = ''; // Clear existing options

    tables.forEach(table => {
        const option = document.createElement('option');
        option.value = table;
        option.textContent = table;
        tableSelect.appendChild(option);
    });

    // Automatically trigger visualization for the first table
    if (tables.length > 0) {
        tableSelect.value = tables[0];
        fetchAndVisualizeData(tables[0]);
    }

    // Add event listener for table selection
    tableSelect.addEventListener('change', () => {
        const selectedTable = tableSelect.value;
        fetchAndVisualizeData(selectedTable);
    });
}

document.getElementById('startRow').addEventListener('change', () => {
    const selectedTable = document.getElementById('tableName').value;
    fetchAndVisualizeData(selectedTable);
});

document.getElementById('endRow').addEventListener('change', () => {
    const selectedTable = document.getElementById('tableName').value;
    fetchAndVisualizeData(selectedTable);
});

function fetchAndVisualizeData(tableName) {
    const startRow = parseInt(document.getElementById('startRow').value);
    const endRow = parseInt(document.getElementById('endRow').value);

    fetch(`/get-data/${tableName}?startRow=${startRow}&endRow=${endRow}`)
        .then(response => response.json())
        .then(data => {
            displayTable(data, startRow);
            visualizeData(); 
        })
        .catch(error => console.error('Error fetching data:', error));
}
