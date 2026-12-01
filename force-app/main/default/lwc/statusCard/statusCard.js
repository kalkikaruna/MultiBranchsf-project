import { LightningElement, api } from 'lwc';

export default class StatusCard extends LightningElement {
    @api heading = 'Pipeline Status';
    @api statusText = 'Ready';
}