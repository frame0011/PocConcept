class MultiSelectComponent {
    constructor(rootElementId, options = {}) {
        this.rootElement = document.getElementById(rootElementId);
        if (!this.rootElement) {
            console.error(`MultiSelectComponent: Root element with ID "${rootElementId}" not found.`);
            return;
        }

        this.options = {
            submitUrl: '/Login/SubmitSelectedOptions',
            mainOptionsSelector: '.main-option',
            subOptionsSelector: '.sub-option',
            uncheckedAllSubId: 'uncheckedAllSub',
            selectedGlobalContainerId: 'selected-global-container',
            selectedCountId: 'selected-count',
            submitButtonId: 'submitSelectedOptions',
            ...options
        };

        this.mainOptions = this.rootElement.querySelectorAll(this.options.mainOptionsSelector);
        this.uncheckedAllSubCheckbox = this.rootElement.querySelector(`#${this.options.uncheckedAllSubId}`);
        this.selectedGlobalContainer = this.rootElement.querySelector(`#${this.options.selectedGlobalContainerId}`);
        this.selectedCountSpan = this.rootElement.querySelector(`#${this.options.selectedCountId}`);
        this.submitButton = this.rootElement.querySelector(`#${this.options.submitButtonId}`);

        this.globallySelectedSubOptionIds = new Set();
        this.activeMainOptionDisplayHistory = []; // เก็บ ID ของ sub-option containers ที่กำลังแสดงตามลำดับการคลิก

        this.init();
    }

    init() {
        if (!this.rootElement) return;

        this._addEventListeners();

        // Initialize globallySelectedSubOptionIds based on initially checked sub-options
        this.rootElement.querySelectorAll(this.options.subOptionsSelector).forEach(subChk => {
            if (subChk.checked) {
                this.globallySelectedSubOptionIds.add(subChk.id);
            }
        });

        // Populate the global display with initially selected sub-options
        this.globallySelectedSubOptionIds.forEach(subId => {
            const subChk = this.rootElement.querySelector(`#${subId}`);
            if (subChk) {
                this._updateGlobalDisplay(subChk, true);
            }
        });

        // Determine which main options should be active for display based on initially checked sub-options
        // And populate activeMainOptionDisplayHistory
        this.mainOptions.forEach(mainChk => {
            const subContainerId = mainChk.getAttribute('data-sub-id');
            if (subContainerId) {
                const subContainer = this.rootElement.querySelector(`#${subContainerId}`);
                if (subContainer) {
                    const anySubChecked = Array.from(subContainer.querySelectorAll(this.options.subOptionsSelector))
                        .some(sub => sub.checked);
                    if (anySubChecked) {
                        // Add to history if any sub-option is checked for this main option
                        // Ensure no duplicates if re-init is called
                        if (!this.activeMainOptionDisplayHistory.includes(subContainerId)) {
                            this.activeMainOptionDisplayHistory.push(subContainerId);
                        }
                    }
                }
            }
        });

        this._syncMainOptionCheckboxesWithSelectedSubs();
        this._updateDisplayLogic();
        this._updateUncheckedAllSubStatus();
    }

    _addEventListeners() {
        this.mainOptions.forEach(mainChk => {
            mainChk.addEventListener('change', () => this._handleMainOptionChange(mainChk));
        });

        this.rootElement.addEventListener('change', (event) => {
            if (event.target && event.target.classList.contains('sub-option')) {
                this._handleSubOptionChange(event.target);
            }
        });

        if (this.uncheckedAllSubCheckbox) {
            this.uncheckedAllSubCheckbox.addEventListener('change', (e) => this._handleUncheckedAllSubChange(e));
        }

        if (this.submitButton) {
            this.submitButton.addEventListener('click', () => this._handleSubmit());
        }

        if (this.selectedGlobalContainer) {
            this.selectedGlobalContainer.addEventListener('change', (event) => {
                if (event.target && event.target.classList.contains('form-check-input')) {
                    this._handleGlobalCheckboxChange(event.target);
                }
            });
        }
    }

    _handleMainOptionChange(mainChk) {
        const currentSubId = mainChk.getAttribute('data-sub-id');
        if (!currentSubId) return;

        const subContainer = this.rootElement.querySelector(`#${currentSubId}`);
        if (!subContainer) {
            console.warn(`Sub-container with ID "${currentSubId}" not found for main option.`);
            return;
        }

        const shouldMainBeChecked = mainChk.checked;

        if (shouldMainBeChecked) {
            // เมื่อ Main Option ถูกเลือก ให้เพิ่ม subContainerId เข้าไปในประวัติ
            // ถ้ามีอยู่แล้ว ให้ลบตัวเดิมออกแล้ว push ใหม่ เพื่อให้เป็นตัวล่าสุด
            const existingIndex = this.activeMainOptionDisplayHistory.indexOf(currentSubId);
            if (existingIndex > -1) {
                this.activeMainOptionDisplayHistory.splice(existingIndex, 1);
            }
            this.activeMainOptionDisplayHistory.push(currentSubId);

            subContainer.querySelectorAll(this.options.subOptionsSelector).forEach(sub => {
                if (!sub.checked) {
                    sub.checked = true;
                    this.globallySelectedSubOptionIds.add(sub.id);
                    this._updateGlobalDisplay(sub, true);
                }
            });
        } else {
            // เมื่อ Main Option ถูกยกเลิกการเลือก ให้ลบ subContainerId ออกจากประวัติ
            // ลบออกจาก history ทันทีเมื่อ main ถูก uncheck
            this.activeMainOptionDisplayHistory = this.activeMainOptionDisplayHistory.filter(id => id !== currentSubId);

            subContainer.querySelectorAll(this.options.subOptionsSelector).forEach(sub => {
                if (sub.checked) {
                    sub.checked = false;
                    this.globallySelectedSubOptionIds.delete(sub.id);
                    this._updateGlobalDisplay(sub, false);
                }
            });
        }

        this._syncMainOptionCheckboxesWithSelectedSubs();
        this._updateDisplayLogic();
        this._updateUncheckedAllSubStatus();
    }

    _handleSubOptionChange(subChk) {
        const subContainerId = subChk.closest('.sub-options')?.id;
        if (!subContainerId) return;

        if (subChk.checked) {
            this.globallySelectedSubOptionIds.add(subChk.id);
            // เมื่อ Sub Option ถูกเลือก ให้เพิ่ม subContainerId ของ Main ที่เกี่ยวข้องเข้าไปในประวัติ
            // ถ้ามีอยู่แล้ว ให้ลบตัวเดิมออกแล้ว push ใหม่ เพื่อให้เป็นตัวล่าสุด
            const existingIndex = this.activeMainOptionDisplayHistory.indexOf(subContainerId);
            if (existingIndex > -1) {
                this.activeMainOptionDisplayHistory.splice(existingIndex, 1);
            }
            this.activeMainOptionDisplayHistory.push(subContainerId);
        } else {
            this.globallySelectedSubOptionIds.delete(subChk.id);
            const subContainer = this.rootElement.querySelector(`#${subContainerId}`);
            if (subContainer) {
                const anyRemainingSubChecked = Array.from(subContainer.querySelectorAll(this.options.subOptionsSelector))
                    .some(sub => this.globallySelectedSubOptionIds.has(sub.id));

                // ถ้าไม่มี Sub Option เหลือใน Main Option นี้ที่ถูกเลือกอยู่ ให้ลบ subContainerId ออกจากประวัติ
                if (!anyRemainingSubChecked) {
                    this.activeMainOptionDisplayHistory = this.activeMainOptionDisplayHistory.filter(id => id !== subContainerId);
                }
            }
        }
        this._updateGlobalDisplay(subChk, subChk.checked);

        this._syncMainOptionCheckboxesWithSelectedSubs();
        this._updateDisplayLogic();
        this._updateUncheckedAllSubStatus();
    }

    _handleUncheckedAllSubChange(e) {
        const checked = e.target.checked;

        // หา ID ของ container ของ main option ที่กำลังแสดง sub-option อยู่
        const currentVisibleSubContainerId = this.activeMainOptionDisplayHistory[this.activeMainOptionDisplayHistory.length - 1];
        if (!currentVisibleSubContainerId) return; // ไม่มีอะไรให้จัดการ

        const subContainer = this.rootElement.querySelector(`#${currentVisibleSubContainerId}`);
        if (!subContainer) return;

        subContainer.querySelectorAll(this.options.subOptionsSelector).forEach(sub => {
            if (sub.checked !== checked) {
                sub.checked = checked;
                if (checked) {
                    this.globallySelectedSubOptionIds.add(sub.id);
                } else {
                    this.globallySelectedSubOptionIds.delete(sub.id);
                }
                this._updateGlobalDisplay(sub, checked);
            }
        });

        // หลังจาก Unchecked All ถ้าไม่มี Sub Option ใน Main ที่แสดงอยู่ถูกเลือกอีกแล้ว
        // ให้ลบ Main Option นั้นออกจากประวัติ เพื่อให้ตัวก่อนหน้าแสดงผลแทน
        const anyRemainingSubChecked = Array.from(subContainer.querySelectorAll(this.options.subOptionsSelector))
            .some(sub => this.globallySelectedSubOptionIds.has(sub.id));

        if (!anyRemainingSubChecked) { // ถ้า Uncheck (checked=false) และไม่มี Sub Option ใดเหลือ
            this.activeMainOptionDisplayHistory = this.activeMainOptionDisplayHistory.filter(id => id !== currentVisibleSubContainerId);
        }

        this._syncMainOptionCheckboxesWithSelectedSubs();
        this._updateDisplayLogic(); // อัปเดตการแสดงผล
        this._updateUncheckedAllSubStatus();
    }

    _handleGlobalCheckboxChange(newCheckbox) {
        const dataIdAttribute = newCheckbox.closest('[data-id]').getAttribute('data-id');
        const targetSubOption = this.rootElement.querySelector(`#${dataIdAttribute}`);

        if (targetSubOption) {
            // อัปเดตสถานะของ checkbox ต้นฉบับ
            targetSubOption.checked = newCheckbox.checked;

            // อัปเดต globallySelectedSubOptionIds โดยตรง
            if (newCheckbox.checked) {
                this.globallySelectedSubOptionIds.add(dataIdAttribute);
                // เมื่อถูก check ใน Selected ก็ต้องอัปเดต activeMainOptionDisplayHistory
                const subContainerId = targetSubOption.closest('.sub-options')?.id;
                if (subContainerId) {
                    const existingIndex = this.activeMainOptionDisplayHistory.indexOf(subContainerId);
                    if (existingIndex > -1) {
                        this.activeMainOptionDisplayHistory.splice(existingIndex, 1);
                    }
                    this.activeMainOptionDisplayHistory.push(subContainerId);
                }
            } else {
                this.globallySelectedSubOptionIds.delete(dataIdAttribute);
                // เมื่อถูก uncheck ใน Selected ก็ต้องเช็ค activeMainOptionDisplayHistory
                const subContainerId = targetSubOption.closest('.sub-options')?.id;
                if (subContainerId) {
                    const subContainer = this.rootElement.querySelector(`#${subContainerId}`);
                    const anyRemainingSubChecked = Array.from(subContainer.querySelectorAll(this.options.subOptionsSelector))
                        .some(sub => this.globallySelectedSubOptionIds.has(sub.id));

                    if (!anyRemainingSubChecked) {
                        this.activeMainOptionDisplayHistory = this.activeMainOptionDisplayHistory.filter(id => id !== subContainerId);
                    }
                }
            }

            this._updateGlobalDisplay(targetSubOption, newCheckbox.checked); // อัปเดตการแสดงผลใน Selected
            this._syncMainOptionCheckboxesWithSelectedSubs(); // ซิงค์ main option
            this._updateDisplayLogic(); // อัปเดตการแสดง sub-options
            this._updateUncheckedAllSubStatus(); // อัปเดตสถานะ Unchecked All
        }
    }

    _updateDisplayLogic() {
        // ซ่อน sub-options ทั้งหมดก่อน
        this.rootElement.querySelectorAll('.sub-options').forEach(subContainer => {
            subContainer.style.display = 'none';
        });

        // แสดงเฉพาะ sub-options ของ main option ล่าสุดที่อยู่ใน activeMainOptionDisplayHistory
        if (this.activeMainOptionDisplayHistory.length > 0) {
            const latestSubContainerId = this.activeMainOptionDisplayHistory[this.activeMainOptionDisplayHistory.length - 1];
            const latestSubContainer = this.rootElement.querySelector(`#${latestSubContainerId}`);
            if (latestSubContainer) {
                latestSubContainer.style.display = 'block';
            }
        }
    }

    // ... (ส่วนอื่นๆ ของโค้ดที่ไม่เปลี่ยนแปลง) ...
    _syncSubOptionCheckboxesWithSelectedSubs() {
        this.rootElement.querySelectorAll(this.options.subOptionsSelector).forEach(subChk => {
            const shouldBeChecked = this.globallySelectedSubOptionIds.has(subChk.id);
            if (subChk.checked !== shouldBeChecked) {
                subChk.checked = shouldBeChecked;
            }
        });
    }

    _syncMainOptionCheckboxesWithSelectedSubs() {
        this.mainOptions.forEach(mainChk => {
            const subId = mainChk.getAttribute('data-sub-id');
            if (subId) {
                const subContainer = this.rootElement.querySelector(`#${subId}`);
                if (subContainer) {
                    const allSubsInGroup = Array.from(subContainer.querySelectorAll(this.options.subOptionsSelector));
                    const allSubsOfThisMainAreSelected = allSubsInGroup.length > 0 && allSubsInGroup.every(sub => this.globallySelectedSubOptionIds.has(sub.id));
                    const anySubOfThisMainIsSelected = allSubsInGroup.some(sub => this.globallySelectedSubOptionIds.has(sub.id));

                    if (allSubsOfThisMainAreSelected) {
                        mainChk.checked = true;
                        mainChk.indeterminate = false;
                    } else if (anySubOfThisMainIsSelected) {
                        mainChk.checked = false;
                        mainChk.indeterminate = true;
                    } else {
                        mainChk.checked = false;
                        mainChk.indeterminate = false;
                    }
                }
            }
        });
    }

    _updateUncheckedAllSubStatus() {
        let allVisibleSubs = [];
        if (this.activeMainOptionDisplayHistory.length > 0) {
            const currentVisibleSubContainerId = this.activeMainOptionDisplayHistory[this.activeMainOptionDisplayHistory.length - 1];
            const container = this.rootElement.querySelector(`#${currentVisibleSubContainerId}`);
            if (container) {
                allVisibleSubs = Array.from(container.querySelectorAll(this.options.subOptionsSelector));
            }
        }

        const uncheckedAllSubCheckbox = this.uncheckedAllSubCheckbox;

        if (uncheckedAllSubCheckbox) {
            if (allVisibleSubs.length === 0) {
                uncheckedAllSubCheckbox.checked = false;
                uncheckedAllSubCheckbox.disabled = true;
            } else {
                uncheckedAllSubCheckbox.disabled = false;
                const allChecked = allVisibleSubs.every(sub => this.globallySelectedSubOptionIds.has(sub.id));
                uncheckedAllSubCheckbox.checked = allChecked;
            }
        }
    }

    _updateGlobalDisplay(checkbox, isChecked) {
        const container = this.selectedGlobalContainer;
        if (!container) {
            console.error("selected-global-container not found.");
            return;
        }

        const label = checkbox.nextElementSibling ? checkbox.nextElementSibling.innerText : '';
        const id = checkbox.id;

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
                newLabel.innerText = label;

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
            countSpan.textContent = this.globallySelectedSubOptionIds.size.toString();
        }
    }

    _handleSubmit() {
        const selectedIds = Array.from(this.globallySelectedSubOptionIds).map(id => id.replace('sub_', ''));

        console.log("IDs to submit:", selectedIds);



        fetch(this.options.submitUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
              
            },
            body: JSON.stringify(selectedIds)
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

    _getAntiForgeryToken() {
        const tokenElement = document.querySelector('input[name="__RequestVerificationToken"]');
        return tokenElement ? tokenElement.value : '';
    }
}

window.MultiSelectComponent = MultiSelectComponent;