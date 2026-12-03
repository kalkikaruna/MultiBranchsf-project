import { LightningElement, api } from 'lwc';

export default class StatusCard extends LightningElement {
    @api headVar = 'Pipeline Status';
    @api statusVar = 'Ready';
}
