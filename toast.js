/* =========================================
   Toast Notification Module
========================================= */

const Toast = {

    show(message, duration = 2200) {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;

    toast.style.opacity = "1";

    clearTimeout(this.timer);

    this.timer = setTimeout(() => {

        toast.style.opacity = "0";

    }, duration);

}

};

function showToast(message, duration = 2200) {
    Toast.show(message, duration);
}
