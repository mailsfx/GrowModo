const track = document.getElementById('workSlider');
const btn = document.getElementById('nextWork');
let isMoved = false;

btn.addEventListener('click', () => {
    if (!isMoved) {
        // Сдвигаем на ширину первого слайда + gap
        track.style.transform = 'translateX(-78%)';
        btn.style.transform = 'rotate(180deg)'; // Разворачиваем стрелку назад
    } else {
        track.style.transform = 'translateX(0)';
        btn.style.transform = 'rotate(0deg)';
    }
    isMoved = !isMoved;
});