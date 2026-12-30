// "Classroom to Nature": writes an institution's enquiry for WhatsApp or email.
(() => {
  const form = document.querySelector('.cn-form');
  if (!form) return;
  const { kind, institution, who, students, ages, date, days, note, plan } = form.elements;
  date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const when = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(Date.parse(`${date.value}T00:00:00Z`));
    const extra = note.value.trim();
    const text = ['Namaste UpNorth,', '', 'Classroom to Nature enquiry.', `${kind.value}: ${institution.value.trim()}`, `Name: ${who.value.trim()}`,
      `Programme: ${plan.value}`, `Students: ${students.value}`, `Age group: ${ages.value.trim()}`, `Arrive: ${when}`, `Days: ${days.value}`, ...(extra ? [`Requirements: ${extra}`] : [])].join('\n');
    if (e.submitter?.value === 'email') location.href = `mailto:contact@upnorth.co.in?subject=${encodeURIComponent(`Classroom to Nature: ${institution.value.trim()}`)}&body=${encodeURIComponent(text)}`;
    else open(`https://wa.me/919816053370?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
})();
