# game/views.py
import random
from django.shortcuts import render
from django.http import JsonResponse

# GridMatch settings
SIZE = 10
ELEMENTS = ['🍎','🍌','🍇','🍒','🍑','🥭','🥝']


# Generate initial grid
def generate_grid(size=SIZE):
    return [[random.choice(ELEMENTS) for _ in range(size)] for _ in range(size)]

# Home page view
def home(request):
    grid = generate_grid()
    return render(request, 'game/home.html', {
        'grid': grid,
        'size': SIZE,
         # pass it to template
    })

# Optional: save score endpoint
def save_score(request):
    if request.method == "POST":
        score = request.POST.get("score")
        # Here you can save to database or just print
        print("Score received:", score)
        return JsonResponse({"status": "success", "score": score})
    return JsonResponse({"status": "error", "message": "Invalid request"})