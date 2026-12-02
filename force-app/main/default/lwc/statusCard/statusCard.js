import { LightningElement, api } from 'lwc';

export default class StatusCard extends LightningElement {
    @api headingTitle = 'Pipeline Status';
    @api statusTextVariable = 'Ready';
}