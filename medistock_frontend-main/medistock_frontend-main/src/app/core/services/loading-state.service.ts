import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingStateService {

    private readonly activeRequestsSig = signal(0);

    readonly isLoading = computed(() => this.activeRequestsSig() > 0);

    start(): void {
        this.activeRequestsSig.update((count) => count + 1);
    }

    stop(): void {
        this.activeRequestsSig.update((count) => Math.max(0, count - 1));
    }

}