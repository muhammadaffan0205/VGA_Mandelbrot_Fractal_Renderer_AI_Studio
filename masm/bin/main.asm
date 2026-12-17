INCLUDE c:\Users\Administrator\.vscode\extensions\istareatscreens.masm-runner-1.0.0\native\irvine\Irvine32.inc

COLS        EQU 79
ROWS        EQU 21
MAX_ITER    EQU 48
ESCAPE_VAL  EQU 1024        ; 4.0 * 256 (Q8.8 fixed-point escape had)

; Mode 1: Mandelbrot 1x (-2.0..+1.0 real, -1.2..+1.2 imag)
M1_RE_MIN   EQU -512
M1_RE_SPAN  EQU 768
M1_IM_MIN   EQU -307
M1_IM_SPAN  EQU 614

; Mode 2: Julia 2x zoom (-0.75..+0.75 real, -0.60..+0.60 imag)
M2_RE_MIN   EQU -192
M2_RE_SPAN  EQU 384
M2_IM_MIN   EQU -154
M2_IM_SPAN  EQU 307
JULIA_CR    EQU -179        ; -0.70 Q8.8 mein
JULIA_CI    EQU 69          ; +0.27 Q8.8 mein

; Mode 3: Burning Ship 2x zoom (-2.0..-0.5 real, -1.5..0.0 imag)
M3_RE_MIN   EQU -512
M3_RE_SPAN  EQU 384
M3_IM_MIN   EQU -384
M3_IM_SPAN  EQU 384

; Mode 4: Tricorn 2x zoom (-1.5..+1.5 real, -1.2..+1.2 imag)
M4_RE_MIN   EQU -384
M4_RE_SPAN  EQU 768
M4_IM_MIN   EQU -307
M4_IM_SPAN  EQU 614

.data
    mode        DWORD 1     ; 1=Mandelbrot, 2=Julia, 3=BurningShip, 4=Tricorn
    escTotal    DWORD 0     ; Mojooda screen par escape hone wale pixels ki ginti
    curX        DWORD 0     ; Screen column (0..78)
    curY        DWORD 0     ; Screen row (0..20)
    cr          SDWORD 0    ; Complex C ka real hissa (Q8.8)
    ci          SDWORD 0    ; Complex C ka imaginary hissa (Q8.8)
    zr          SDWORD 0    ; Z ka real hissa (Q8.8)
    zi          SDWORD 0    ; Z ka imaginary hissa (Q8.8)
    zr2         SDWORD 0    ; Zr^2 (Q8.8) live tracer ke liye
    zi2         SDWORD 0    ; Zi^2 (Q8.8) live tracer ke liye
    mag2        SDWORD 0    ; |Z|^2 = Zr^2 + Zi^2 (Q8.8)

    ; --- Main Menu Strings ---
    mHdr        BYTE "======================================================================", 0
    mTitle      BYTE "   4-MEMBER ASM FRACTAL STUDIO + LIVE Q8.8 CALCULATION ENGINE", 0
    m1          BYTE "  [1] Member 1 - Mandelbrot Full Screen (1x View)", 0
    m2          BYTE "  [2] Member 2 - Julia Full Screen (2x Zoom)", 0
    m3          BYTE "  [3] Member 3 - Burning Ship Full Screen (2x Zoom)", 0
    m4          BYTE "  [4] Member 4 - Tricorn Full Screen (2x Zoom)", 0
    m5          BYTE "  [5] Live Step-by-Step Calculation Tracer (Real Q8.8 Numbers)", 0
    m6          BYTE "  [6] Visual Math & Q8.8 Pipeline Diagram (How ASM Computes It)", 0
    m7          BYTE "  [7] Live Color Palette & Escape Spectrum Bar", 0
    m0          BYTE "  [0] Exit Program", 0
    mPrompt     BYTE "  Select option (0-7): ", 0

    ; --- Footer Strings ---
    f1          BYTE "M1: Mandelbrot 1x | Escaped: ", 0
    f2          BYTE "M2: Julia 2x (-0.7+0.27i) | Escaped: ", 0
    f3          BYTE "M3: Burning Ship 2x (|Z|) | Escaped: ", 0
    f4          BYTE "M4: Tricorn 2x (Conj) | Escaped: ", 0
    fEnd        BYTE " | Any key -> Menu", 0

    ; --- Screen 5: Live Calculation Tracer Strings ---
    tHdr        BYTE "=== LIVE Q8.8 CALCULATION TRACER (Pixel X=48, Y=8 in Mandelbrot) ===", 0
    tSub1       BYTE "Step 1 (MapByMode): Cr = -512 + (48 * 768)/79 = ", 0
    tSub2       BYTE " | Ci = -307 + (8 * 614)/21 = ", 0
    tCols       BYTE "Iter |    Zr    |    Zi    |   Zr^2   |   Zi^2   | |Z|^2 (Limit 1024)", 0
    tLine       BYTE "-----+----------+----------+----------+----------+--------------------", 0
    tSep        BYTE " | ", 0
    tEscMsg     BYTE "  <-- ESCAPED! (> 1024)", 0
    tStayMsg    BYTE "  (Inside <= 1024)", 0

    ; --- Screen 6: Visual Math & Q8.8 Architecture Strings ---
    gHdr        BYTE "=== HOW ASSEMBLY CALCULATES FRACTALS (VISUAL PIPELINE) ===", 0
    gBox1       BYTE "[Screen (X,Y)] ---> [MapByMode: Q8.8] ---> [CalcByMode: Z=Z^2+C] ---> [Color]", 0
    gQ8Title    BYTE "1. Q8.8 Fixed-Point Format (No FPU Needed, 256 = 1.0):", 0
    gQ8Bits     BYTE "   [ Sign (1 bit) | Integer (7 bits) | Fraction (8 bits) ]", 0
    gQ8Ex       BYTE "   Examples:  1.0 = +256 | -2.0 = -512 | 4.0 (Escape) = 1024 | -0.70 = -179", 0
    gMulTitle   BYTE "2. Fixed-Point Multiplication (IMUL + SAR 8):", 0
    gMulEx      BYTE "   Zr * Zr gives Q16.16 (scaled by 65536) -> SAR EAX, 8 divides by 256 -> Q8.8", 0
    gFormTitle  BYTE "3. 4 Fractal Formulas Used in CalcByMode:", 0
    gForm1      BYTE "   [1] Mandelbrot  : Z0 = 0          | Zr' = Zr^2 - Zi^2 + Cr, Zi' = 2*Zr*Zi + Ci", 0
    gForm2      BYTE "   [2] Julia (2x)  : Z0 = Pixel      | C = (-179, +69) fixed constant", 0
    gForm3      BYTE "   [3] BurningShip : |Zr|, |Zi| first| Creates ship-mast reflection symmetry", 0
    gForm4      BYTE "   [4] Tricorn     : Conjugate Z     | Zi' = -(2*Zr*Zi) + Ci (NEG EAX)", 0

    ; --- Screen 7: Color Spectrum Strings ---
    pHdr        BYTE "=== LIVE ESCAPE ITERATION COLOR SPECTRUM (GetPaletteColor) ===", 0
    pInfo       BYTE "Formula: Color = (Iterations MOD 14) + 1   |   If Iter == 48 -> Black (Inside)", 0
    pRowLbl     BYTE "Iter ", 0
    pColLbl     BYTE " -> Color #", 0
    pInsideLbl  BYTE "Iter 48 (MAX_ITER) -> Color #0 (BLACK = Inside Fractal Set)", 0

.code
main PROC
menu_lp:
    call DrawMenu               ; Main menu screen draw karta hai
    call ReadChar               ; User ki key parhta hai (AL mein ASCII aata hai)
    call DispatchChoice         ; Key ke mutabiq alag functionality chalata hai
    cmp eax, 0                  ; Check karta hai ke exit (0) to nahi chuna
    jne menu_lp                 ; Agar 0 nahi to wapas menu par jata hai
    call Clrscr                 ; Exit se pehle screen saaf karta hai
    exit                        ; Program band karta hai
main ENDP

; ----------------------------------------------------------------------------
; Main Menu Screen
; ----------------------------------------------------------------------------
DrawMenu PROC
    push eax
    push edx

    mov eax, lightGray
    call SetTextColor
    call Clrscr

    mov eax, lightCyan
    call SetTextColor
    mov edx, OFFSET mHdr
    call WriteString
    call Crlf
    mov edx, OFFSET mTitle
    call WriteString
    call Crlf
    mov edx, OFFSET mHdr
    call WriteString
    call Crlf
    call Crlf

    mov eax, white
    call SetTextColor
    mov edx, OFFSET m1
    call WriteString
    call Crlf
    mov edx, OFFSET m2
    call WriteString
    call Crlf
    mov edx, OFFSET m3
    call WriteString
    call Crlf
    mov edx, OFFSET m4
    call WriteString
    call Crlf
    call Crlf

    mov eax, yellow
    call SetTextColor
    mov edx, OFFSET m5
    call WriteString
    call Crlf

    mov eax, lightGreen
    call SetTextColor
    mov edx, OFFSET m6
    call WriteString
    call Crlf
    mov edx, OFFSET m7
    call WriteString
    call Crlf
    call Crlf

    mov eax, lightRed
    call SetTextColor
    mov edx, OFFSET m0
    call WriteString
    call Crlf
    call Crlf

    mov eax, yellow
    call SetTextColor
    mov edx, OFFSET mPrompt
    call WriteString

    pop edx
    pop eax
    ret
DrawMenu ENDP

; ----------------------------------------------------------------------------
; Central Choice Router (0..7)
; ----------------------------------------------------------------------------
DispatchChoice PROC
    cmp al, '0'
    je go_exit
    cmp al, '1'
    je go_m1
    cmp al, '2'
    je go_m2
    cmp al, '3'
    je go_m3
    cmp al, '4'
    je go_m4
    cmp al, '5'
    je go_tracer
    cmp al, '6'
    je go_math
    cmp al, '7'
    je go_palette

    mov eax, 1
    ret

go_m1:
    mov mode, 1
    call RenderFullScreen
    mov eax, 1
    ret

go_m2:
    mov mode, 2
    call RenderFullScreen
    mov eax, 1
    ret

go_m3:
    mov mode, 3
    call RenderFullScreen
    mov eax, 1
    ret

go_m4:
    mov mode, 4
    call RenderFullScreen
    mov eax, 1
    ret

go_tracer:
    call ShowLiveTracer
    mov eax, 1
    ret

go_math:
    call ShowVisualMath
    mov eax, 1
    ret

go_palette:
    call ShowPaletteBar
    mov eax, 1
    ret

go_exit:
    mov eax, 0
    ret
DispatchChoice ENDP

; ----------------------------------------------------------------------------
; Screen 5: Live Step-by-Step Calculation Tracer (Shows real values per iter)
; ----------------------------------------------------------------------------
ShowLiveTracer PROC
    push eax
    push ebx
    push ecx
    push edx
    push esi
    push edi

    call Clrscr
    mov eax, yellow
    call SetTextColor
    mov edx, OFFSET tHdr
    call WriteString
    call Crlf
    call Crlf

    ; Pixel X=48, Y=8 ko Mandelbrot mode mein map karta hai
    mov mode, 1
    mov curX, 48
    mov curY, 8
    call MapByMode

    mov eax, lightCyan
    call SetTextColor
    mov edx, OFFSET tSub1
    call WriteString
    mov eax, cr
    call WriteInt
    mov edx, OFFSET tSub2
    call WriteString
    mov eax, ci
    call WriteInt
    call Crlf
    call Crlf

    mov eax, white
    call SetTextColor
    mov edx, OFFSET tCols
    call WriteString
    call Crlf
    mov edx, OFFSET tLine
    call WriteString
    call Crlf

    ; Z0 = 0 + 0i se live iterations chalata hai aur har step print karta hai
    mov zr, 0
    mov zi, 0
    mov ecx, 1

trace_loop:
    ; Zr^2 = (Zr * Zr) >> 8
    mov eax, zr
    imul eax, zr
    sar eax, 8
    mov zr2, eax

    ; Zi^2 = (Zi * Zi) >> 8
    mov eax, zi
    imul eax, zi
    sar eax, 8
    mov zi2, eax

    ; |Z|^2 = Zr^2 + Zi^2
    mov eax, zr2
    add eax, zi2
    mov mag2, eax

    ; Agla Zi aur Zr nikalta hai
    mov eax, zr
    imul eax, zi
    shl eax, 1
    sar eax, 8
    add eax, ci
    mov edi, eax            ; next zi

    mov eax, zr2
    sub eax, zi2
    add eax, cr
    mov zr, eax             ; next zr
    mov zi, edi

    ; Row print karta hai: Iter | Zr | Zi | Zr^2 | Zi^2 | |Z|^2
    mov eax, lightGray
    call SetTextColor
    mov eax, ecx
    call WriteDec
    mov edx, OFFSET tSep
    call WriteString

    mov eax, zr
    call WriteInt
    mov edx, OFFSET tSep
    call WriteString

    mov eax, zi
    call WriteInt
    mov edx, OFFSET tSep
    call WriteString

    mov eax, zr2
    call WriteInt
    mov edx, OFFSET tSep
    call WriteString

    mov eax, zi2
    call WriteInt
    mov edx, OFFSET tSep
    call WriteString

    mov eax, mag2
    call WriteInt

    ; Check escape (> 1024)
    cmp mag2, ESCAPE_VAL
    jg trace_escaped

    mov eax, lightGreen
    call SetTextColor
    mov edx, OFFSET tStayMsg
    call WriteString
    call Crlf

    inc ecx
    cmp ecx, 12
    jle trace_loop
    jmp trace_done

trace_escaped:
    mov eax, lightRed
    call SetTextColor
    mov edx, OFFSET tEscMsg
    call WriteString
    call Crlf

trace_done:
    call Crlf
    mov eax, lightGray
    call SetTextColor
    call WaitMsg

    pop edi
    pop esi
    pop edx
    pop ecx
    pop ebx
    pop eax
    ret
ShowLiveTracer ENDP

; ----------------------------------------------------------------------------
; Screen 6: Visual Math & Q8.8 Fixed-Point Pipeline Diagram
; ----------------------------------------------------------------------------
ShowVisualMath PROC
    push eax
    push edx

    call Clrscr
    mov eax, lightCyan
    call SetTextColor
    mov edx, OFFSET gHdr
    call WriteString
    call Crlf
    call Crlf

    mov eax, yellow
    call SetTextColor
    mov edx, OFFSET gBox1
    call WriteString
    call Crlf
    call Crlf

    mov eax, lightGreen
    call SetTextColor
    mov edx, OFFSET gQ8Title
    call WriteString
    call Crlf
    mov eax, white
    call SetTextColor
    mov edx, OFFSET gQ8Bits
    call WriteString
    call Crlf
    mov edx, OFFSET gQ8Ex
    call WriteString
    call Crlf
    call Crlf

    mov eax, lightGreen
    call SetTextColor
    mov edx, OFFSET gMulTitle
    call WriteString
    call Crlf
    mov eax, white
    call SetTextColor
    mov edx, OFFSET gMulEx
    call WriteString
    call Crlf
    call Crlf

    mov eax, lightGreen
    call SetTextColor
    mov edx, OFFSET gFormTitle
    call WriteString
    call Crlf
    mov eax, lightGray
    call SetTextColor
    mov edx, OFFSET gForm1
    call WriteString
    call Crlf
    mov edx, OFFSET gForm2
    call WriteString
    call Crlf
    mov edx, OFFSET gForm3
    call WriteString
    call Crlf
    mov edx, OFFSET gForm4
    call WriteString
    call Crlf
    call Crlf

    call WaitMsg

    pop edx
    pop eax
    ret
ShowVisualMath ENDP

; ----------------------------------------------------------------------------
; Screen 7: Live Color Palette & Escape Spectrum Bar
; ----------------------------------------------------------------------------
ShowPaletteBar PROC
    push eax
    push ebx
    push ecx
    push edx

    call Clrscr
    mov eax, lightCyan
    call SetTextColor
    mov edx, OFFSET pHdr
    call WriteString
    call Crlf

    mov eax, lightGray
    call SetTextColor
    mov edx, OFFSET pInfo
    call WriteString
    call Crlf
    call Crlf

    xor ecx, ecx            ; Iteration 0..13 ke live color bars dikhata hai

pal_demo_lp:
    mov eax, lightGray
    call SetTextColor
    mov edx, OFFSET pRowLbl
    call WriteString
    mov eax, ecx
    call WriteDec

    mov eax, ecx
    call GetPaletteColor
    mov ebx, eax            ; Chosen color code save karta hai

    mov edx, OFFSET pColLbl
    call WriteString
    mov eax, ebx
    call WriteDec
    mov al, ' '
    call WriteChar
    call WriteChar

    ; Is iteration ka actual colored block bar draw karta hai
    mov eax, ebx
    call SetTextColor
    mov edx, 24
bar_chars:
    mov al, 0DBh
    call WriteChar
    dec edx
    jnz bar_chars

    call Crlf
    inc ecx
    cmp ecx, 14
    jl pal_demo_lp

    call Crlf
    mov eax, yellow
    call SetTextColor
    mov edx, OFFSET pInsideLbl
    call WriteString
    call Crlf
    call Crlf

    mov eax, lightGray
    call SetTextColor
    call WaitMsg

    pop edx
    pop ecx
    pop ebx
    pop eax
    ret
ShowPaletteBar ENDP

; ----------------------------------------------------------------------------
; Member 1..4 Coordinate Mapper (Q8.8 Fixed-Point)
; ----------------------------------------------------------------------------
MapByMode PROC
    push ebx
    push edx
    push esi
    push edi

    cmp mode, 2
    je vp_m2
    cmp mode, 3
    je vp_m3
    cmp mode, 4
    je vp_m4

    mov esi, M1_RE_MIN
    mov edi, M1_RE_SPAN
    call ScaleX
    mov cr, eax
    mov esi, M1_IM_MIN
    mov edi, M1_IM_SPAN
    call ScaleY
    mov ci, eax
    jmp vp_done

vp_m2:
    mov esi, M2_RE_MIN
    mov edi, M2_RE_SPAN
    call ScaleX
    mov cr, eax
    mov esi, M2_IM_MIN
    mov edi, M2_IM_SPAN
    call ScaleY
    mov ci, eax
    jmp vp_done

vp_m3:
    mov esi, M3_RE_MIN
    mov edi, M3_RE_SPAN
    call ScaleX
    mov cr, eax
    mov esi, M3_IM_MIN
    mov edi, M3_IM_SPAN
    call ScaleY
    mov ci, eax
    jmp vp_done

vp_m4:
    mov esi, M4_RE_MIN
    mov edi, M4_RE_SPAN
    call ScaleX
    mov cr, eax
    mov esi, M4_IM_MIN
    mov edi, M4_IM_SPAN
    call ScaleY
    mov ci, eax

vp_done:
    pop edi
    pop esi
    pop edx
    pop ebx
    ret
MapByMode ENDP

ScaleX PROC
    mov eax, curX
    imul eax, edi
    cdq
    mov ebx, COLS
    idiv ebx
    add eax, esi
    ret
ScaleX ENDP

ScaleY PROC
    mov eax, curY
    imul eax, edi
    cdq
    mov ebx, ROWS
    idiv ebx
    add eax, esi
    ret
ScaleY ENDP

; ----------------------------------------------------------------------------
; Multi-Fractal Iteration Engine (Modes 1..4)
; ----------------------------------------------------------------------------
CalcByMode PROC
    push ebx
    push ecx
    push edx
    push esi
    push edi

    cmp mode, 2
    je init_j

    mov zr, 0
    mov zi, 0
    jmp begin_lp

init_j:
    mov eax, cr
    mov zr, eax
    mov eax, ci
    mov zi, eax
    mov cr, JULIA_CR
    mov ci, JULIA_CI

begin_lp:
    xor ecx, ecx

loop_it:
    cmp mode, 3
    jne check_m4

    cmp zr, 0
    jge abs_zi
    neg zr
abs_zi:
    cmp zi, 0
    jge check_m4
    neg zi

check_m4:
    mov eax, zr
    imul eax, zr
    sar eax, 8
    mov ebx, eax

    mov eax, zi
    imul eax, zi
    sar eax, 8
    mov esi, eax

    mov eax, ebx
    add eax, esi
    cmp eax, ESCAPE_VAL
    jg exit_lp

    mov eax, zr
    imul eax, zi
    shl eax, 1
    sar eax, 8

    cmp mode, 4
    jne add_ci
    neg eax

add_ci:
    add eax, ci
    mov edi, eax

    mov eax, ebx
    sub eax, esi
    add eax, cr
    mov zr, eax
    mov zi, edi

    inc ecx
    cmp ecx, MAX_ITER
    jl loop_it

exit_lp:
    mov eax, ecx

    pop edi
    pop esi
    pop edx
    pop ecx
    pop ebx
    ret
CalcByMode ENDP

; ----------------------------------------------------------------------------
; Color Mapper (1..14 for escaped pixels, 0 = Black for inside set)
; ----------------------------------------------------------------------------
GetPaletteColor PROC
    push ebx
    push edx

    cmp eax, MAX_ITER
    jae inside_black

    inc escTotal
    xor edx, edx
    mov ebx, 14
    div ebx
    inc edx
    mov eax, edx
    jmp pal_out

inside_black:
    mov eax, black

pal_out:
    pop edx
    pop ebx
    ret
GetPaletteColor ENDP

; ----------------------------------------------------------------------------
; Full-Screen Renderer for Modes 1..4
; ----------------------------------------------------------------------------
RenderFullScreen PROC
    push eax
    push ecx
    push edx

    call Clrscr
    mov escTotal, 0
    mov curY, 0

r_lp:
    mov curX, 0

c_lp:
    call MapByMode
    call CalcByMode
    call GetPaletteColor

    push eax
    call SetTextColor
    mov dh, BYTE PTR curY
    mov dl, BYTE PTR curX
    call Gotoxy
    mov al, 0DBh
    call WriteChar
    pop eax

    inc curX
    cmp curX, COLS
    jl c_lp

    inc curY
    cmp curY, ROWS
    jl r_lp

    mov eax, lightGray
    call SetTextColor
    mov dh, ROWS
    mov dl, 0
    call Gotoxy

    cmp mode, 2
    je show_f2
    cmp mode, 3
    je show_f3
    cmp mode, 4
    je show_f4

    mov edx, OFFSET f1
    jmp print_footer

show_f2:
    mov edx, OFFSET f2
    jmp print_footer

show_f3:
    mov edx, OFFSET f3
    jmp print_footer

show_f4:
    mov edx, OFFSET f4

print_footer:
    call WriteString
    mov eax, escTotal
    call WriteDec
    mov edx, OFFSET fEnd
    call WriteString
    call ReadChar

    pop edx
    pop ecx
    pop eax
    ret
RenderFullScreen ENDP

END main