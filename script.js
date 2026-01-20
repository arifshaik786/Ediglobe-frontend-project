
let exceptions = [];
let exceptionIdCounter = 1;

// ========================================
// DOM Elements
// ========================================
const exceptionForm = document.querySelector('#exceptionForm');
const exceptionsTableBody = document.querySelector('#exceptionsTableBody');
const emptyState = document.querySelector('#emptyState');
const openCountElement = document.querySelector('#openCount');
const resolvedCountElement = document.querySelector('#resolvedCount');
const filterIssueType = document.querySelector('#filterIssueType');
const filterStatus = document.querySelector('#filterStatus');

// ========================================
// Form Submission Handler
// ========================================
exceptionForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form values
    const deliveryId = document.querySelector('#deliveryId').value.trim();
    const customerName = document.querySelector('#customerName').value.trim();
    const issueType = document.querySelector('#issueType').value;
    const priorityRadio = document.querySelector('input[name="priority"]:checked');
    const notes = document.querySelector('#notes').value.trim();
    
    // Validate required fields
    if (!deliveryId || !customerName || !issueType || !priorityRadio) {
        alert('Please fill in all required fields.');
        return;
    }
    
    const priority = priorityRadio.value;
    
    // Create exception object
    const exception = {
        id: exceptionIdCounter++,
        deliveryId: deliveryId,
        customerName: customerName,
        issueType: issueType,
        priority: priority,
        status: 'Open',
        notes: notes
    };
    
    // Add to exceptions array
    exceptions.push(exception);
    
    // Add row to table
    addRowToTable(exception);
    
    // Update statistics
    updateStatistics();
    
    // Reset form
    exceptionForm.reset();
    
    // Hide empty state
    hideEmptyState();
});

// ========================================
// Add Row to Table
// ========================================
function addRowToTable(exception) {
    const row = document.createElement('tr');
    row.setAttribute('data-id', exception.id);
    row.setAttribute('data-issue-type', exception.issueType);
    row.setAttribute('data-status', exception.status);
    
    // Add high priority class if applicable
    if (exception.priority === 'High') {
        row.classList.add('row-high-priority');
    }
    
    // Create table cells
    const deliveryIdCell = document.createElement('td');
    deliveryIdCell.textContent = exception.deliveryId;
    
    const customerNameCell = document.createElement('td');
    customerNameCell.textContent = exception.customerName;
    
    const issueTypeCell = document.createElement('td');
    issueTypeCell.textContent = exception.issueType;
    
    const priorityCell = document.createElement('td');
    const priorityBadge = document.createElement('span');
    priorityBadge.textContent = exception.priority;
    priorityBadge.classList.add('priority-' + exception.priority.toLowerCase());
    priorityCell.appendChild(priorityBadge);
    
    const statusCell = document.createElement('td');
    const statusBadge = document.createElement('span');
    statusBadge.textContent = exception.status;
    statusBadge.classList.add('status-' + exception.status.toLowerCase());
    statusCell.appendChild(statusBadge);
    
    const actionsCell = document.createElement('td');
    
    // Create Resolve button
    const resolveButton = document.createElement('button');
    resolveButton.textContent = 'Resolve';
    resolveButton.classList.add('btn', 'btn-resolve');
    resolveButton.addEventListener('click', function() {
        resolveException(exception.id, row, statusBadge, resolveButton);
    });
    
    // Create Delete button
    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.classList.add('btn', 'btn-delete');
    deleteButton.addEventListener('click', function() {
        deleteException(exception.id, row);
    });
    
    actionsCell.appendChild(resolveButton);
    actionsCell.appendChild(deleteButton);
    
    // Append cells to row
    row.appendChild(deliveryIdCell);
    row.appendChild(customerNameCell);
    row.appendChild(issueTypeCell);
    row.appendChild(priorityCell);
    row.appendChild(statusCell);
    row.appendChild(actionsCell);
    
    // Append row to table body
    exceptionsTableBody.appendChild(row);
}

// ========================================
// Resolve Exception
// ========================================
function resolveException(id, row, statusBadge, resolveButton) {
    // Find exception in array
    const exception = exceptions.find(ex => ex.id === id);
    if (!exception) return;
    
    // Update exception status
    exception.status = 'Resolved';
    
    // Update row attributes
    row.setAttribute('data-status', 'Resolved');
    
    // Add resolved visual state
    row.classList.add('row-resolved');
    
    // Update status badge
    statusBadge.textContent = 'Resolved';
    statusBadge.classList.remove('status-open');
    statusBadge.classList.add('status-resolved');
    
    // Disable resolve button
    resolveButton.disabled = true;
    
    // Update statistics
    updateStatistics();
}

// ========================================
// Delete Exception
// ========================================
function deleteException(id, row) {
    // Show confirmation prompt
    const confirmed = confirm('Are you sure you want to delete this exception record?');
    
    if (!confirmed) return;
    
    // Remove from exceptions array
    const index = exceptions.findIndex(ex => ex.id === id);
    if (index !== -1) {
        exceptions.splice(index, 1);
    }
    
    // Remove row from table
    row.remove();
    
    // Update statistics
    updateStatistics();
    
    // Show empty state if no exceptions
    if (exceptions.length === 0) {
        showEmptyState();
    }
}

// ========================================
// Update Statistics
// ========================================
function updateStatistics() {
    const openCount = exceptions.filter(ex => ex.status === 'Open').length;
    const resolvedCount = exceptions.filter(ex => ex.status === 'Resolved').length;
    
    openCountElement.textContent = openCount;
    resolvedCountElement.textContent = resolvedCount;
}

// ========================================
// Empty State Management
// ========================================
function hideEmptyState() {
    emptyState.style.display = 'none';
}

function showEmptyState() {
    emptyState.style.display = 'block';
}

// ========================================
// Filter Functionality
// ========================================
filterIssueType.addEventListener('change', applyFilters);
filterStatus.addEventListener('change', applyFilters);

function applyFilters() {
    const selectedIssueType = filterIssueType.value;
    const selectedStatus = filterStatus.value;
    
    // Get all table rows
    const rows = exceptionsTableBody.querySelectorAll('tr');
    
    rows.forEach(row => {
        const rowIssueType = row.getAttribute('data-issue-type');
        const rowStatus = row.getAttribute('data-status');
        
        let showRow = true;
        
        // Check issue type filter
        if (selectedIssueType !== 'all' && rowIssueType !== selectedIssueType) {
            showRow = false;
        }
        
        // Check status filter
        if (selectedStatus !== 'all' && rowStatus !== selectedStatus) {
            showRow = false;
        }
        
        // Show or hide row
        if (showRow) {
            row.classList.remove('row-hidden');
        } else {
            row.classList.add('row-hidden');
        }
    });
}

// ========================================
// Initialize on Page Load
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    updateStatistics();
    showEmptyState();
});
