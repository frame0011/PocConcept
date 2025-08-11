// selected.js

function initializeFundSearch(fundData, onSelectCallback) {
    const searchInput = document.getElementById('searchInput');
    const searchDropdown = document.getElementById('searchDropdown');
    const searchOptions = document.getElementById('searchOptions');
    const clearBtn = document.getElementById('clearBtn');

    if (!searchInput || !searchDropdown || !searchOptions) {
        console.error("HTML elements for fund search not found.");
        return;
    }

    function renderOptions(options) {
        searchOptions.innerHTML = '';
        if (options.length === 0) {
            searchOptions.innerHTML = '<div class="option-item">ไม่พบข้อมูล</div>';
            return;
        }
        options.forEach(fund => {
            const div = document.createElement('div');
            div.className = 'option-item';
            div.textContent = fund.name;
            div.addEventListener('click', () => {
                searchInput.value = fund.name;
                searchDropdown.style.display = 'none';
                clearBtn.style.display = 'flex';
                if (typeof onSelectCallback === 'function') {
                    onSelectCallback(fund);
                }
            });
            searchOptions.appendChild(div);
        });
    }

    renderOptions(fundData);

    searchInput.addEventListener('click', () => {
        searchInput.readOnly = false;
        searchDropdown.style.display = 'block';
        searchInput.focus();
    });

    searchInput.addEventListener('keyup', (e) => {
        const searchText = e.target.value.toLowerCase();
        const filteredData = fundData.filter(fund => fund.name.toLowerCase().includes(searchText));
        renderOptions(filteredData);
    });

    clearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        searchInput.value = '';
        searchInput.readOnly = false;
        clearBtn.style.display = 'none';
        renderOptions(fundData);
        searchInput.focus();
        searchDropdown.style.display = 'block';
        if (typeof onSelectCallback === 'function') {
            onSelectCallback(null);
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-select-container')) {
            searchDropdown.style.display = 'none';
            searchInput.readOnly = true;
        }
    });
}