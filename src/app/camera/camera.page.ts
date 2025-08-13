import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, Platform, ToastController } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';

@Component({
  selector: 'app-camera',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Cámara</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-button expand="full" (click)="takePhoto()">Tomar foto</ion-button>
      <ion-button expand="full" fill="outline" (click)="pickImage()">Elegir desde galería</ion-button>

      <div *ngIf="photo">
        <ion-card>
          <img [src]="photo" alt="Foto tomada" />
          <ion-card-content>
            <ion-button expand="block" (click)="savePhoto()">Guardar</ion-button>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `
})
export class CameraPage {
  photo?: string;

  constructor(private platform: Platform, private toastCtrl: ToastController) {}

  async takePhoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera
      });
      this.photo = image.webPath;
    } catch (err) {
      console.error('Error tomando foto', err);
    }
  }

  async pickImage() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos
      });
      this.photo = image.webPath;
    } catch (err) {
      console.error('Error eligiendo imagen', err);
    }
  }

  async savePhoto() {
    if (!this.photo) return;
    try {
      if (this.platform.is('hybrid')) {
        const response = await fetch(this.photo);
        const blob = await response.blob();
        const base64 = await this.convertBlobToBase64(blob) as string;

        const fileName = `photo_${Date.now()}.jpeg`;
        await Filesystem.writeFile({
          path: fileName,
          data: base64,
          directory: Directory.Documents
        });

        const t = await this.toastCtrl.create({ message: 'Foto guardada en almacenamiento de la app', duration: 2000 });
        await t.present();
      } else {
        const a = document.createElement('a');
        a.href = this.photo;
        a.download = 'photo.jpg';
        a.click();
      }
    } catch (err) {
      console.error('Error guardando foto', err);
    }
  }

  private convertBlobToBase64 = (blob: Blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const dataUrl = reader.result as string;
        resolve(dataUrl.split(',')[1]);
      };
      reader.readAsDataURL(blob);
    });
}
