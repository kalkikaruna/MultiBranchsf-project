import { LightningElement, api } from 'lwc';

export default class StatusCard extends LightningElement {
    @api headVari = 'Pipeline Status';
    @api statusVari = 'Ready';
}
