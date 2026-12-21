"""Hazır çizim yardımcısı. Tarayıcıda ve gerçek Tkinter Canvas üzerinde çalışır."""


def bitki_ciz(tuval, asama, tema="#20765f"):
    asama = max(0, min(4, int(asama)))
    tuval._bahce_asamasi = asama
    tuval.delete("all")
    tuval.create_rectangle(0, 0, 440, 300, fill="#eaf5f0", outline="")
    tuval.create_oval(325, 25, 380, 80, fill="#f3d58a", outline="")
    for x, y in [(52, 42), (76, 36), (100, 44), (280, 68), (305, 60), (330, 70)]:
        tuval.create_oval(x, y, x + 42, y + 23, fill="#ffffff", outline="")
    tuval.create_oval(-80, 235, 290, 400, fill="#d4e8dc", outline="")
    tuval.create_oval(190, 244, 530, 410, fill="#c2decf", outline="")
    tuval.create_oval(156, 266, 284, 283, fill="#a8c5b6", outline="")
    tuval.create_polygon(170, 214, 270, 214, 258, 272, 182, 272, fill="#c67d59", outline="")
    tuval.create_rectangle(164, 207, 276, 222, fill="#db9770", outline="")
    tuval.create_oval(173, 205, 267, 217, fill="#6e4b3a", outline="")
    tuval.create_line(220, 214, 220, 202 - asama * 25, fill=tema, width=7)
    if asama == 0:
        tuval.create_oval(207, 195, 220, 208, fill=tema, outline="")
        tuval.create_oval(221, 191, 235, 205, fill="#64a887", outline="")
    for i in range(asama):
        y = 186 - i * 25
        tuval.create_oval(172 - i * 3, y - 24, 221, y + 3, fill=tema, outline="")
        tuval.create_oval(220, y - 35, 270 + i * 2, y - 7, fill="#6cad87", outline="")
        tuval.create_line(188, y - 13, 220, y + 1, fill="#b4d7bb", width=2)
    if asama == 4:
        for x, y in [(207, 75), (225, 75), (198, 89), (233, 89), (215, 100)]:
            tuval.create_oval(x, y, x + 20, y + 20, fill="#edb8ae", outline="")
        tuval.create_oval(214, 86, 234, 106, fill="#f3d58a", outline="")
    tuval.create_text(220, 291, text=["Bir tohumla başla", "İlk yaprak", "Kök salıyorsun", "Büyümeye devam", "Bir odak, bir çiçek"][asama], fill="#355f4d", font=("Arial", 10))
