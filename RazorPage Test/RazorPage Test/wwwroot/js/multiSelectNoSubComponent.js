// DirectSelectComponent.js
class MultiSelectNoSubComponent {
    constructor(rootElementId, options = {}) {
        this.rootElement = document.getElementById(rootElementId);
        if (!this.rootElement) {
            console.error(`DirectSelectComponent: Root element with ID "${rootElementId}" not found.`);
            return;
        }

        this.options = {
            submitUrl: '/Login/SubmitSelectedOptions',
            selectItemSelector: '.direct-select-item',
            selectedDisplayContainerId: 'selected-display-container',
            selectedCountId: 'selected-count',
            submitButtonId: 'submitSelectedOptions',
            ...options
        };

        this.selectItems = this.rootElement.querySelectorAll(this.options.selectItemSelector);
        this.selectedDisplayContainer = this.rootElement.querySelector(`#${this.options.selectedDisplayContainerId}`);
        this.selectedCountSpan = this.rootElement.querySelector(`#${this.options.selectedCountId}`);
        this.submitButton = this.rootElement.querySelector(`#${this.options.submitButtonId}`);

        this.selectedIds = new Set();

        this.init();
    }

    init() {
        if (!this.rootElement) return;

        this._addEventListeners();

        this.selectItems.forEach(itemChk => {
            if (itemChk.checked) {
                this.selectedIds.add(itemChk.id);
            }
        });

        this.selectedIds.forEach(id => {
            const itemElement = this.rootElement.querySelector(`#${id}`);
            if (itemElement) {
                this._updateSelectedDisplay(itemElement, true);
            }
        });

        this._updateSelectedCount();
    }

    _addEventListeners() {
        this.selectItems.forEach(itemChk => {
            itemChk.addEventListener('change', () => this._handleItemChange(itemChk));
        });

        if (this.submitButton) {
            this.submitButton.addEventListener('click', () => this._handleSubmit());
        }

        if (this.selectedDisplayContainer) {
            this.selectedDisplayContainer.addEventListener('change', (event) => {
                if (event.target && event.target.classList.contains('form-check-input')) {
                    this._handleDisplayCheckboxChange(event.target);
                }
            });
        }
    }

    _handleItemChange(itemChk) {
        if (itemChk.checked) {
            this.selectedIds.add(itemChk.id);
        } else {
            this.selectedIds.delete(itemChk.id);
        }
        this._updateSelectedDisplay(itemChk, itemChk.checked);
    }

    _handleDisplayCheckboxChange(displayCheckbox) {
        const originalId = displayCheckbox.closest('[data-id]').getAttribute('data-id');
        const originalItem = this.rootElement.querySelector(`#${originalId}`);

        if (originalItem) {
            originalItem.checked = displayCheckbox.checked;

            if (displayCheckbox.checked) {
                this.selectedIds.add(originalId);
            } else {
                this.selectedIds.delete(originalId);
            }

            this._updateSelectedDisplay(originalItem, displayCheckbox.checked);
        }
    }

    _updateSelectedDisplay(itemCheckbox, isChecked) {
        const container = this.selectedDisplayContainer;
        if (!container) {
            console.error("Selected display container not found.");
            return;
        }

        const labelText = itemCheckbox.nextElementSibling ? itemCheckbox.nextElementSibling.innerText : '';
        const id = itemCheckbox.id;

        if (isChecked) {
            if (!container.querySelector(`[data-id="${id}"]`)) {
                const wrapper = document.createElement('div');
                wrapper.classList.add('form-check', 'd-flex', 'align-items-center', 'mb-1');
                wrapper.setAttribute('data-id', id);

                const newCheckbox = document.createElement('input');
                newCheckbox.type = 'checkbox';
                newCheckbox.classList.add('form-check-input');
                newCheckbox.checked = true;

                const newLabel = document.createElement('label');
                newLabel.classList.add('form-check-label', 'ms-1');
                newLabel.innerText = labelText;

                wrapper.appendChild(newCheckbox);
                wrapper.appendChild(newLabel);
                container.appendChild(wrapper);
            }
        } else {
            const existing = container.querySelector(`[data-id="${id}"]`);
            if (existing) {
                existing.remove();
            }
        }
        this._updateSelectedCount();
    }

    _updateSelectedCount() {
        const countSpan = this.selectedCountSpan;
        if (countSpan) {
            countSpan.textContent = this.selectedIds.size.toString();
        }
    }

    _handleSubmit() {
        const idsToSubmit = Array.from(this.selectedIds).map(id => {
            return id.replace(/^main_/, ''); // ลบ prefix 'main_' ออกไป
        });

        console.log("IDs to submit:", idsToSubmit);

    
     

        fetch(this.options.submitUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
               
            },
            body: JSON.stringify(idsToSubmit)
        })
            .then(response => {
                if (!response.ok) {
                    return response.text().then(text => {
                        throw new Error(text || `HTTP error! status: ${response.status}`);
                    });
                }
                return response.json();
            })
            .then(result => {
                alert('Submission successful!');
            })
            .catch(error => {
                alert('Error submitting data: ' + error.message);
            });
    }


}

window.MultiSelectNoSubComponent = MultiSelectNoSubComponent;