// fullcalendar.js

function initializeCalendar(rawData, onDateClickCallback) {
    const calendarEvents = [];
    const colorMap = {
        isHoliday: '#dc3545',
        isPurchasable: '#28a745',
        isSellable: '#ffc107',
        isDividendPaid: '#17a2b8'
    };

    rawData.forEach(monthData => {
        monthData.dates.forEach(dateInfo => {
            const date = dateInfo.date.split('T')[0];
            const eventTitles = [];
            const eventColors = [];

            if (dateInfo.isHoliday) { eventTitles.push('วันหยุด'); eventColors.push(colorMap.isHoliday); }
            if (dateInfo.isPurchasable) { eventTitles.push('ซื้อได้'); eventColors.push(colorMap.isPurchasable); }
            if (!dateInfo.isSellable) { eventTitles.push('ขายได้'); eventColors.push(colorMap.isSellable); }
            if (!dateInfo.isDividendPaid) { eventTitles.push('ปันผล'); eventColors.push(colorMap.isDividendPaid); }

            if (eventTitles.length > 0) {
                calendarEvents.push({
                    title: eventTitles.join(', '),
                    start: date,
                    backgroundColor: eventColors[0],
                    extendedProps: dateInfo
                });
            }
        });
    });

    const calendarEl = document.getElementById('calendar');
    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'multiMonthYear',
        datesSet: function (info) {
            document.getElementById('currentYear').textContent = info.start.getFullYear();
        },
        headerToolbar: false,
        locale: 'th',
        events: calendarEvents,
        dateClick: function (info) {
            if (typeof onDateClickCallback === 'function') {
                const clickedDateData = calendarEvents.find(event => event.start === info.dateStr);
                onDateClickCallback(clickedDateData ? clickedDateData.extendedProps : { date: info.dateStr });
            }
            document.querySelectorAll('.clicked-day').forEach(el => el.classList.remove('clicked-day'));
            info.dayEl.classList.add('clicked-day');
        }
    });

    calendar.render();

    document.getElementById('prev').addEventListener('click', () => calendar.prev());
    document.getElementById('next').addEventListener('click', () => calendar.next());
    document.getElementById('todayBtn').addEventListener('click', () => calendar.today());
}