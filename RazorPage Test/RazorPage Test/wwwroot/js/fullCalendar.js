// fullcalendar.js

function initializeCalendar(rawData, onDateClickCallback) {
    function transformDataToEvents(data) {
        const events = [];
        // สร้างวัตถุ Date สำหรับวันที่ปัจจุบัน
        const currentDate = new Date();
        // ตั้งเวลาให้เป็นเที่ยงคืน เพื่อให้เปรียบเทียบได้เฉพาะวันที่
        currentDate.setHours(0, 0, 0, 0);

        data.forEach(monthData => {
            monthData.dates.forEach(dateDetail => {
                const eventDate = new Date(dateDetail.date);
                // ตั้งเวลาให้เป็นเที่ยงคืน เพื่อให้เปรียบเทียบได้เฉพาะวันที่
                eventDate.setHours(0, 0, 0, 0);

                // เงื่อนไข: ถ้า eventDate มากกว่าหรือเท่ากับวันที่ปัจจุบัน
                if (eventDate >= currentDate) {
                    // FullCalendar ต้องการวันที่ในรูปแบบ ISO 8601
                    const eventDateString = dateDetail.date.slice(0, 10);

                    if (dateDetail.isHoliday) {
                        events.push({
                            title: 'วันหยุด',
                            start: eventDateString,
                            classNames: 'event-holiday'
                        });
                    }
                    if (!dateDetail.isHoliday && !dateDetail.isDividendPaid) {
                        events.push({
                            title: 'จ่ายปันผล',
                            start: eventDateString,
                            classNames: 'event-dividend'
                        });
                    }
                    if (!dateDetail.isHoliday && !dateDetail.isPurchasable) {
                        events.push({
                            title: 'ซื้อได้',
                            start: eventDateString,
                            classNames: 'event-purchasable'
                        });
                    }
                    if (!dateDetail.isHoliday && !dateDetail.isSellable) {
                        events.push({
                            title: 'ขายได้',
                            start: eventDateString,
                            classNames: 'event-sellable'
                        });
                    }
                }
            });
        });
        return events;
    }

    const calendarEvents = transformDataToEvents(rawData);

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