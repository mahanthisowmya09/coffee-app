console.log("Script loaded successfully");

document.addEventListener('DOMContentLoaded', () => {
    const coffeeList = document.getElementById('coffee-list');
    const coffeeForm = document.getElementById('coffee-form');

    const fetchCoffees = async () => {
        const response = await fetch('/api/coffees');
        const coffees = await response.json();
        coffeeList.innerHTML = coffees.map(coffee => `
            <div class="coffee-item">
                <h2>${coffee.name}</h2>
                <p>Roast: ${coffee.roast}</p>
                <p>Price: $${coffee.price.toFixed(2)}</p>
            </div>
        `).join('');
    };

    coffeeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const roast = document.getElementById('roast').value;
        const price = parseFloat(document.getElementById('price').value);

        const response = await fetch('/api/coffees', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, roast, price })
        });

        if (response.ok) {
            fetchCoffees(); // Refresh the list
            coffeeForm.reset(); // Clear the form
        }
    });

    fetchCoffees(); // Initial fetch
});
