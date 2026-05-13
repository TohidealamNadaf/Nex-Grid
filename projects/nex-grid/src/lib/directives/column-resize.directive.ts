import { Directive, ElementRef, EventEmitter, HostListener, Input, Output, Renderer2 } from '@angular/core';

@Directive({
    selector: '[ugColumnResize]',
    standalone: true
})
export class ColumnResizeDirective {
    @Input('ugColumnResize') columnField!: string;
    @Output() resizeEnd = new EventEmitter<{ field: string, width: number }>();

    private startX!: number;
    private startWidth!: number;
    private minWidth = 50;

    constructor(private el: ElementRef, private renderer: Renderer2) { }

    @HostListener('mousedown', ['$event'])
    onMouseDown(event: MouseEvent) {
        event.preventDefault();
        event.stopPropagation();

        this.startX = event.pageX;
        this.startWidth = this.el.nativeElement.parentElement.offsetWidth;

        const mouseMoveListener = this.renderer.listen('document', 'mousemove', (e: MouseEvent) => {
            const width = Math.max(this.minWidth, this.startWidth + (e.pageX - this.startX));
            this.renderer.setStyle(this.el.nativeElement.parentElement, 'width', `${width}px`);
        });

        const mouseUpListener = this.renderer.listen('document', 'mouseup', (e: MouseEvent) => {
            mouseMoveListener(); // Unregister
            mouseUpListener();   // Unregister
            const finalWidth = Math.max(this.minWidth, this.startWidth + (e.pageX - this.startX));
            this.resizeEnd.emit({ field: this.columnField, width: finalWidth });
        });
    }
}
