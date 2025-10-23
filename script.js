const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbwLVUbWiqkWxi3WpW5HAqftzPM0gOv1NqI2iDDtazcR-Yurf084HHM0GNq8Do3te4w0Zw/exec'; // **ต้องเปลี่ยนเป็น URL ที่ได้จาก Apps Script ของคุณ**

let allItems = []; // เก็บข้อมูลทั้งหมดที่ได้จาก API
let displayedItems = []; // เก็บข้อมูลที่ถูกกรองและแสดงผล

document.addEventListener('DOMContentLoaded', () => {
    fetchItems();

    // Event Listeners สำหรับ Search และ Filter
    document.getElementById('searchBar').addEventListener('input', filterAndDisplayItems);
    document.getElementById('typeFilter').addEventListener('change', filterAndDisplayItems);
});

async function fetchItems() {
    try {
        const response = await fetch(GAS_API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allItems = await response.json();
        // กรองข้อมูลเฉพาะที่สถานะเป็น 'Active' (หรือคุณอาจจะแสดงทั้งหมดแล้วกรองในภายหลัง)
        allItems = allItems.filter(item => item.Status === 'Active');
        filterAndDisplayItems(); // แสดงผลข้อมูลเริ่มต้น
    } catch (error) {
        console.error("Could not fetch items:", error);
        document.getElementById('itemsContainer').innerHTML = `<p class="text-center text-danger">Failed to load items. Please try again later.</p>`;
    }
}

function filterAndDisplayItems() {
    const searchTerm = document.getElementById('searchBar').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;

    displayedItems = allItems.filter(item => {
        const matchesSearch = item.Item.toLowerCase().includes(searchTerm) || 
                              item.Description.toLowerCase().includes(searchTerm) ||
                              item.Location.toLowerCase().includes(searchTerm);
        
        const matchesType = typeFilter === 'All' || item.Type === typeFilter;

        return matchesSearch && matchesType;
    });

    displayItems(displayedItems);
}


function displayItems(itemsToDisplay) {
    const container = document.getElementById('itemsContainer');
    container.innerHTML = ''; // ล้างข้อมูลเดิม

    if (itemsToDisplay.length === 0) {
        container.innerHTML = `<p class="text-center col-12">No items found matching your criteria.</p>`;
        return;
    }

    itemsToDisplay.forEach(item => {
        const card = document.createElement('div');
        card.className = 'col-md-4 mb-4'; // Bootstrap grid system

        // กำหนด badge class ตามประเภท
        const badgeClass = item.Type === 'Lost' ? 'badge-lost' : 'badge-found';
        const itemDate = new Date(item.Date); // แปลงวันที่เป็น Object เพื่อจัดรูปแบบ

        card.innerHTML = `
            <div class="item-card position-relative">
                <span class="badge ${badgeClass}">${item.Type}</span>
                <img src="${item.Image || 'https://via.placeholder.com/200x200?text=No+Image'}" class="card-img-top" alt="${item.Item}">
                <div class="card-body">
                    <h5 class="card-title">${item.Item}</h5>
                    <p class="card-text"><strong>Description:</strong> ${item.Description}</p>
                    <p class="card-text"><strong>Date:</strong> ${itemDate.toLocaleDateString()}</p>
                    <p class="card-text"><strong>Location:</strong> ${item.Location}</p>
                    <!-- <p class="card-text"><strong>Contact:</strong> ${item.ContactInfo}</p> -->
                    <!-- ระวังเรื่องการแสดงข้อมูลส่วนตัวโดยตรงบนหน้าเว็บ -->
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}