/**
 * public/assets/js/app.js
 * Minimal vanilla JS — confirm dialogs and flash auto-dismiss.
 */

// Confirm delete / destructive actions
document.querySelectorAll('[data-confirm]').forEach(function (el) {
    el.addEventListener('click', function (e) {
        if (!confirm(el.dataset.confirm)) {
            e.preventDefault();
        }
    });
});

// Auto-dismiss flash alerts after 4 seconds
setTimeout(function () {
    document.querySelectorAll('.alert').forEach(function (el) {
        el.style.transition = 'opacity .5s';
        el.style.opacity = '0';
        setTimeout(function () { el.remove(); }, 500);
    });
}, 4000);
